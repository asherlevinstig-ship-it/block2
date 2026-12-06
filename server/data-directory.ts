import {homedir} from 'node:os';
import {resolve} from 'node:path';

/** Keep production saves outside the replaceable deployment checkout. */
export const dataDirectory=resolve(process.env.SKYREACH_DATA_DIR??(process.env.NODE_ENV==='production'||process.env.COLYSEUS_CLOUD!==undefined?resolve(homedir(),'.skyreach-data'):'.local-data'));
