import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function esObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null;
}

function obtenerAppFirebaseAdmin() {
    const appExistente = getApps()[0];
    if (appExistente) return appExistente;

    const credencialesJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!credencialesJson) {
        throw new Error('Falta configurar FIREBASE_SERVICE_ACCOUNT_JSON.');
    }

    const credenciales: unknown = JSON.parse(credencialesJson);
    if (
        !esObjeto(credenciales)
        || typeof credenciales.project_id !== 'string'
        || typeof credenciales.client_email !== 'string'
        || typeof credenciales.private_key !== 'string'
    ) {
        throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON no tiene un formato válido.');
    }

    return initializeApp({
        credential: cert({
            projectId: credenciales.project_id,
            clientEmail: credenciales.client_email,
            privateKey: credenciales.private_key.replace(/\\n/g, '\n'),
        }),
    });
}

function textoPlano(valor: unknown, alternativo: string): string {
    if (typeof valor !== 'string' || !valor.trim()) return alternativo;
    return valor.replace(/\s+/g, ' ').trim();
}

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Método no permitido.' });
    }

    const authorization = req.headers.authorization;
    const token = typeof authorization === 'string'
        ? authorization.match(/^Bearer\s+(.+)$/i)?.[1]
        : undefined;

    if (!token) {
        return res.status(401).json({ error: 'Debes iniciar sesión para enviar el resumen.' });
    }

    const region = process.env.AWS_REGION;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const emailRemitente = process.env.AWS_SES_FROM_EMAIL;

    if (!region || !accessKeyId || !secretAccessKey || !emailRemitente) {
        console.error('Falta configurar una o más variables de AWS SES.');
        return res.status(500).json({ error: 'El envío de correo no está configurado.' });
    }

    try {
        const app = obtenerAppFirebaseAdmin();
        let usuario: DecodedIdToken;
        try {
            usuario = await getAuth(app).verifyIdToken(token);
        } catch {
            return res.status(401).json({ error: 'La sesión no es válida. Inicia sesión nuevamente.' });
        }

        if (!usuario.email) {
            return res.status(400).json({ error: 'La cuenta no tiene un correo asociado.' });
        }

        const snapshot = await getFirestore(app)
            .collection('tareas')
            .where('usuarioId', '==', usuario.uid)
            .get();

        const tareas = snapshot.docs.map((documento) => {
            const datos = documento.data();
            return {
                titulo: textoPlano(datos.titulo, 'Tarea sin título'),
                completada: datos.completada === true,
                prioridad: textoPlano(datos.prioridad, 'media'),
                fechaVencimiento: textoPlano(datos.fechaVencimiento, ''),
            };
        });

        const completadas = tareas.filter((tarea) => tarea.completada).length;
        const pendientes = tareas.length - completadas;
        const porcentaje = tareas.length > 0
            ? Math.round((completadas / tareas.length) * 100)
            : 0;
        const detalleTareas = tareas.length > 0
            ? tareas.map((tarea) => {
                const estado = tarea.completada ? 'Completada' : 'Pendiente';
                const vencimiento = tarea.fechaVencimiento
                    ? ` | Vence: ${tarea.fechaVencimiento}`
                    : '';
                return `- ${tarea.titulo} | ${estado} | Prioridad: ${tarea.prioridad}${vencimiento}`;
            })
            : ['No tienes tareas registradas.'];

        const cuerpo = [
            'Este es el resumen de tus tareas:',
            '',
            `Total: ${tareas.length}`,
            `Completadas: ${completadas}`,
            `Pendientes: ${pendientes}`,
            `Progreso: ${porcentaje}%`,
            '',
            'Detalle:',
            ...detalleTareas,
        ].join('\n');

        const ses = new SESClient({
            region,
            credentials: { accessKeyId, secretAccessKey },
        });

        await ses.send(new SendEmailCommand({
            Source: emailRemitente,
            Destination: { ToAddresses: [usuario.email] },
            Message: {
                Subject: {
                    Data: 'Resumen de tus tareas',
                    Charset: 'UTF-8',
                },
                Body: {
                    Text: {
                        Data: cuerpo,
                        Charset: 'UTF-8',
                    },
                },
            },
        }));

        return res.status(200).json({ message: 'Resumen enviado correctamente.' });
    } catch (error) {
        console.error('No se pudo verificar la cuenta o enviar el resumen.', error);
        return res.status(500).json({ error: 'No se pudo enviar el resumen. Inténtalo nuevamente.' });
    }
}
