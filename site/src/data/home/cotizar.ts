/**
 * Las opciones de los selectores de "Cotizá tu proyecto". La lista está en un solo lugar,
 * backend/lambda/send-email/opciones-cotizacion.json, porque la Lambda acepta sólo esos valores:
 * cambiar una opción ahí pide volver a generar send-email.zip y publicar el sitio.
 */
import opciones from '@repo/backend/lambda/send-email/opciones-cotizacion.json';

export const { tipoProyecto, inversion, plazo } = opciones;
