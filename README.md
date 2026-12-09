# Atlas Market

Tienda deportiva de Atlas Club. Catálogo en Vue 3, fichas por presentación y sabor, carrito persistente y pedidos por WhatsApp. El panel permite administrar productos, fotos, variantes, precios y colecciones.

- [Tienda](https://atlas-market.nexocolmj.workers.dev/)
- [Panel de administración](https://atlas-market.nexocolmj.workers.dev/admin)

## Desarrollo

Con Node.js 22.13 o posterior, ejecuta `npm run dev` y abre el puerto 5173. Para probar la creación del primer administrador en tu base local, proporciona un código temporal en la variable de entorno `ATLAS_ACTIVATION`. La base SQLite local se guarda en `.local/`. Ejecuta `npm test` para comprobar la autenticación, los precios, el catálogo, la persistencia de imágenes y el mensaje de un carrito mixto.

## Publicación

La web usa Workers Static Assets. El catálogo, las fotos agregadas desde el panel y las sesiones viven en un Durable Object SQLite propio. El carrito reside en el navegador y los datos de entrega pasan a WhatsApp al finalizar.

Ejecuta `npm run deploy` con Python 3 y las variables de entorno `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN` de la cuenta que aloja el Worker. El despliegue actualiza el código y los recursos estáticos sin reemplazar el catálogo editado desde el panel. Solo para una instalación nueva, usa `python3 scripts/deploy.py --first-install` con un código aleatorio en `ATLAS_ACTIVATION`. El servidor conserva su huella SHA-256. El primer administrador elige su usuario y contraseña en el panel.

## Estructura

- `public/` contiene la tienda, el panel, la biblioteca de Vue, fuentes y fotografías.
- `src/` contiene el catálogo inicial y la aplicación de Cloudflare.
- `drizzle/` contiene el esquema SQLite.
- `scripts/` contiene la compilación, el servidor local, las pruebas y la publicación.
