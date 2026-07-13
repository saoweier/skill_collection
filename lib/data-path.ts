import * as path from 'path';

/** Keep production data outside a replaceable application release directory. */
export const DATA_DIR = process.env.SKILLREVIEW_DATA_DIR
  ? path.resolve(process.env.SKILLREVIEW_DATA_DIR)
  : path.join(process.cwd(), 'var', 'data');
