const child_process = require('child_process');
const fs = require('fs');
const path = require('path');
const process = require('process');

const ROOT = 'public/music';

// Parse the duration of an Ogg/Vorbis file without ffmpeg: the granule
// position of the last page (total samples) divided by the sample rate.
const getOggDuration = filePath => {
  const buffer = fs.readFileSync(filePath);
  if (buffer.toString('latin1', 0, 4) !== 'OggS') {
    return null;
  }

  const identify = buffer.indexOf('\x01vorbis');
  if (identify === -1) {
    return null;
  }
  const sampleRate = buffer.readUInt32LE(identify + 12);
  if (sampleRate === 0) {
    return null;
  }

  for (let i = buffer.length - 4; i >= 0; i--) {
    if (buffer.readUInt32BE(i) === 0x4f676753) {
      const granule = buffer.readBigUInt64LE(i + 6);
      // Skip continuation pages (granule positions of -1 and -2).
      if (granule > 0n && granule < 0xfffffffffffffffen) {
        return Number((granule * 1000n) / BigInt(sampleRate));
      }
    }
  }
  return null;
};

const getDurations = dir => {
  const durations = Object.create(null);
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = `${dir}/${file}`;
    const stat = fs.statSync(filePath);

    // Scan the directory for files.
    if (stat.isDirectory()) {
      Object.assign(durations, getDurations(filePath));
    }

    // Get the duration of the file.
    else if (stat.isFile()) {
      const ffmpeg = child_process.spawnSync('ffmpeg', [
        '-i',
        path.resolve(filePath),
      ]);
      const duration = ffmpeg.stderr
        .toString('utf8')
        .match(/Duration: (\d{2}):(\d{2}):(\d{2})\.(\d{2})/);

      // Newer ffmpeg versions reject files with corrupt Ogg page CRCs, so
      // fall back to parsing the Ogg container natively.
      if (duration === null) {
        const oggDuration = getOggDuration(filePath);
        if (oggDuration === null) {
          throw new Error(`Cannot decode duration for ${filePath}.`);
        }
        durations[filePath] = oggDuration;
        continue;
      }

      const [, hours, minutes, seconds, centiseconds] = duration;
      durations[filePath] =
        parseInt(centiseconds) * 10 +
        parseInt(seconds) * 1000 +
        parseInt(minutes) * 60000 +
        parseInt(hours) * 3600000;
    }
  }
  return durations;
};

const durations = getDurations(ROOT);
const durationsClean = Object.create(null);
for (const [filePath, duration] of Object.entries(durations)) {
  durationsClean[filePath.substring(ROOT.length + 1, filePath.length - 4)] =
    duration;
}

const mapEntryToKeyValue = ([fileName, duration]) =>
  `  '${fileName}': ${duration},`;

const keyValues = Object.entries(durationsClean)
  .map(mapEntryToKeyValue)
  .join('\n');

fs.writeFileSync(
  `${process.cwd()}/src/constants/durations.ts`,
  `export default {
${keyValues}
};
`,
);
