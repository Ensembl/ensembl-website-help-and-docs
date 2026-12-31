import { unified } from 'unified';
import { readSync } from 'to-vfile';
import parse from 'remark-parse';
import remark2rehype from 'remark-rehype';
import raw from 'rehype-raw';
import extract from 'remark-extract-frontmatter';
import frontmatter from 'remark-frontmatter';
import html from 'rehype-stringify';
import yaml from 'yaml';

import imagePlugin from './imagePlugin.ts';

const parseMarkdown = async (pathToFile: string) => {
  const processedFile = await
    unified()
      .use(parse)
      .use(frontmatter, ['yaml', 'toml'])
      .use(extract, { yaml: yaml.parse })
      .use(remark2rehype, {allowDangerousHtml: true})
      .use(raw)
      .use(imagePlugin)
      .use(html)
      .process(readSync(pathToFile));


  return {
    ...processedFile.data as Record<string, unknown>,
    html: String(processedFile)
  };
};

export default parseMarkdown;
