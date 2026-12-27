import { serveWorker } from '../../../lib/serveWorker.ts';
import { analyseWithCheck } from './check.ts';

serveWorker(analyseWithCheck);
