import {Config} from '@remotion/cli/config';
// В облачной среде без доступа к remotion.media используется уже установленный браузер.
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
