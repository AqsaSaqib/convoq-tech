// Layout / shared-layout animation features. Imported lazily (code-split) only
// where `layoutId` is needed, so the main bundle stays on `domAnimation`.
import { domMax } from 'framer-motion';

export default domMax;
