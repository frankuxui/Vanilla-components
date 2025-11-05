import { strapi } from '@strapi/client'

/**
 * @function getStrapiClient
 * @description
 * Inicializa y retorna un cliente de Strapi para interactuar con la API de Strapi desde el frontend o backend.
 *
 * - Lee la URL base y el token de autenticación desde variables de entorno.
 * - Lanza un error si no encuentra la configuración necesaria.
 * - Configura el cliente con cabeceras JSON por defecto.
 *
 * @returns {import('@strapi/client').StrapiClient} Instancia configurada del cliente de Strapi.
 *
 * @throws {Error} Si faltan las variables de entorno necesarias:
 *  - `NEXT_PUBLIC_STRAPI_CMS_API` o `STRAPI_CMS_API`
 *  - `NEXT_PUBLIC_STRAPI_CMS_TOKEN` o `STRAPI_CMS_TOKEN`
 *
 * @example
 * ```ts
 * const client = getStrapiClient()
 * const articles = await client.collection('articles').find()
 * ```
 */

const BASE_URL = "https://cms.frankuxui.dev/api"

export function getStrapiClient() {
  const apiUrl = "https://cms.frankuxui.dev"
  const token = ""

  if (!apiUrl || !token) {
    throw new Error('Strapi API URL and token must be defined in environment variables.')
  }

  return strapi({
    baseURL: BASE_URL,
    auth: token,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}
