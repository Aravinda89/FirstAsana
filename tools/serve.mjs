// Local web server for development: npm run serve, then open http://localhost:8100
// ES modules do not load from file:// URLs, so the page has to be served over http.
import { ROOT, serve } from './static.mjs';

const { url } = await serve(Number(process.env.PORT) || 8100);
console.log(`Serving ${ROOT}\nOpen ${url}`);
