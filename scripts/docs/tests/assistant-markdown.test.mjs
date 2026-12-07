import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assistantMarkdown } from '../../../lib/docs/assistant-markdown.mjs';

const options = {
  pageUrl: 'https://www.kodasoft.pl/docs/en/opero/page',
  absolute: (path) => new URL(path, 'https://www.kodasoft.pl').toString(),
  locale: 'en',
};
const md = (text, extra = {}) => assistantMarkdown(text, { ...options, ...extra });

test('site-relative and anchor links become absolute and keep their anchors', () => {
  assert.equal(
    md('See [Rules](/docs/en/opero/rules#conditions), [below](#limits) and [Opero](https://opero.kodasoft.pl).'),
    'See [Rules](https://www.kodasoft.pl/docs/en/opero/rules#conditions), [below](https://www.kodasoft.pl/docs/en/opero/page#limits) and [Opero](https://opero.kodasoft.pl).',
  );
});

test('Steps and Step wrappers are flattened and their content un-indented', () => {
  const input = [
    '<Steps>',
    '  <Step>',
    '    ### Open it [#open-it]',
    '',
    '    Press **Open**.',
    '',
    '    * a nested list',
    '      * deeper',
    '  </Step>',
    '',
    '  <Step>',
    '    ### Save [#save]',
    '  </Step>',
    '</Steps>',
  ].join('\n');
  assert.equal(
    md(input),
    '### Open it [#open-it]\n\nPress **Open**.\n\n* a nested list\n  * deeper\n\n### Save [#save]',
  );
});

test('a Callout becomes a blockquote with its title in bold', () => {
  const input = 'Before.\n\n<Callout type="warn" title="Cannot be undone">\n  Deleted records are gone.\n\n  See [Trash](/docs/en/trash).\n</Callout>\n\nAfter.';
  assert.equal(
    md(input),
    'Before.\n\n> **Cannot be undone**\n> Deleted records are gone.\n>\n> See [Trash](https://www.kodasoft.pl/docs/en/trash).\n\nAfter.',
  );
  assert.equal(md('<Callout type="info">\n  Just a note.\n</Callout>'), '> Just a note.');
  assert.equal(md('<Callout title="One line">Inline body.</Callout>'), '> **One line**\n> Inline body.');
});

test('Cards become one tight list of absolute links; empty Cards disappear', () => {
  const input = [
    '## Next',
    '',
    '<Cards>',
    '  <Card title="Upgrade" href="/docs/en/extensions/upgrade">',
    '    Review a new version.',
    '  </Card>',
    '',
    '  <Card title="Build" href="/docs/en/developer/extensions" />',
    '</Cards>',
    '',
    '<Cards />',
  ].join('\n');
  assert.equal(
    md(input),
    '## Next\n\n- [Upgrade](https://www.kodasoft.pl/docs/en/extensions/upgrade): Review a new version.\n- [Build](https://www.kodasoft.pl/docs/en/developer/extensions)',
  );
});

test('other component tags are dropped, keeping their content; a title is kept in bold', () => {
  assert.equal(
    md('<Accordions>\n  <Accordion title="Why?">\n    Because.\n  </Accordion>\n</Accordions>'),
    '**Why?**\nBecause.',
  );
  assert.equal(md('{/* generated, do not edit */}\n\nText.'), 'Text.');
});

test('images become one short screenshot line, or nothing without alt text', () => {
  assert.equal(
    md('Intro.\n\n<img alt="The filter row with &#x22;szkol&#x22; typed" src="__img0" />\n\n<img alt="" src="__img1" />\n\nEnd.'),
    'Intro.\n\n_Screenshot: The filter row with "szkol" typed_\n\nEnd.',
  );
  assert.equal(md('<img alt="Lista" src="__img0" />', { locale: 'pl' }), '_Zrzut ekranu: Lista_');
});

test('escaped braces and numeric entities are unescaped', () => {
  assert.equal(
    md('The dialog &#x2A;*Token created: \\{name\\}** shows `x&#x60; once.'),
    'The dialog **Token created: {name}** shows `x` once.',
  );
});

test('padded tables become compact rows with a minimal separator', () => {
  const input = [
    '| Status | When                      |',
    '| ------ | ------------------------: |',
    '| `401`  | Missing token \\| expired. |',
  ].join('\n');
  assert.equal(md(input), '| Status | When |\n| --- | ---: |\n| `401` | Missing token \\| expired. |');
});

test('runs of blank lines collapse to one and trailing spaces go', () => {
  assert.equal(md('One.   \n\n\n\n\nTwo.\n\n\n'), 'One.\n\nTwo.');
});

test('fenced code blocks are untouched, also inside a Step', () => {
  const fenced = '```json\n{\n  "title": "\\{x\\}",\n  "link": "[a](/docs/en/x)",\n\n\n  "img": "<img alt=\\"a\\" />",\n  "row": "|  a  |  b  |"\n}\n```';
  assert.equal(md(fenced), fenced);
  const inStep = '<Steps>\n  <Step>\n    ```http\n    POST /v1/x\n\n    {\n      "a": 1\n    }\n    ```\n  </Step>\n</Steps>';
  assert.equal(md(inStep), '```http\nPOST /v1/x\n\n{\n  "a": 1\n}\n```');
  assert.equal(md('````md\n```\n<Steps>\n```\n````'), '````md\n```\n<Steps>\n```\n````');
});

test('lowercase placeholders in text are not taken for components', () => {
  assert.equal(md('Open `/manage/<orgId>/forms/<formId>`.'), 'Open `/manage/<orgId>/forms/<formId>`.');
});
