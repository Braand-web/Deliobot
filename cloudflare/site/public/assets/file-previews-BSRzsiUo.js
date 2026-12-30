import{i as e,n as t}from"./browser-C8cc1i9H.js";import{P as n,_ as r}from"./solid-Bz30ubL8.js";import{t as i}from"./mock-pdf-CIIBVrUB.js";import{f as a}from"./chat-visual-BkRe5MSa.js";var o=`/__delio/chat-visual`;async function s(e){let t=await fetch(o,{method:`POST`,body:a(e)});if(!t.ok)throw Error(`The Storybook server did not keep the page: ${t.status}`);return t.text()}var c=`<!doctype html>
<html><head>
<style>
  .chart { display: grid; gap: 8px; }
  .caption { color: var(--muted-foreground); font-size: 12px; }
  svg { width: 100%; height: 220px; display: block; }
  .label { fill: var(--muted-foreground); font-size: 11px; }
  .value { fill: var(--foreground); font-size: 11px; font-variant-numeric: tabular-nums; }
  .legend { display: flex; gap: 16px; font-size: 12px; color: var(--muted-foreground); }
  .legend span::before { content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 6px; background: var(--swatch); }
</style>
</head><body>
<div class="chart">
  <div class="caption">Agent runs per day, last week</div>
  <svg id="bars" role="img" aria-label="Agent runs per day: Monday 42, Tuesday 58, Wednesday 51, Thursday 74, Friday 66, Saturday 18, Sunday 12"></svg>
  <div class="legend"><span style="--swatch: var(--chart-1)">Finished</span><span style="--swatch: var(--chart-2)">Stopped</span></div>
</div>
<script>
  const days = [["Mon", 38, 4], ["Tue", 51, 7], ["Wed", 47, 4], ["Thu", 66, 8], ["Fri", 60, 6], ["Sat", 17, 1], ["Sun", 11, 1]];
  const svg = document.getElementById("bars");
  const draw = () => {
    const width = svg.clientWidth, height = 220, bottom = 24, top = 16;
    const max = Math.max(...days.map(([, done, stopped]) => done + stopped));
    const step = width / days.length, bar = Math.min(40, step * 0.6);
    const scale = (value) => (value / max) * (height - bottom - top);
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.innerHTML = days.map(([day, done, stopped], index) => {
      const x = index * step + (step - bar) / 2;
      const doneHeight = scale(done), stoppedHeight = scale(stopped);
      const base = height - bottom;
      return '<rect x="' + x + '" y="' + (base - doneHeight) + '" width="' + bar + '" height="' + doneHeight + '" rx="3" fill="var(--chart-1)"/>' +
        '<rect x="' + x + '" y="' + (base - doneHeight - stoppedHeight - 2) + '" width="' + bar + '" height="' + stoppedHeight + '" rx="3" fill="var(--chart-2)"/>' +
        '<text class="value" x="' + (x + bar / 2) + '" y="' + (base - doneHeight - stoppedHeight - 8) + '" text-anchor="middle">' + (done + stopped) + '</text>' +
        '<text class="label" x="' + (x + bar / 2) + '" y="' + (height - 6) + '" text-anchor="middle">' + day + '</text>';
    }).join("");
  };
  new ResizeObserver(draw).observe(svg);
<\/script>
</body></html>`,l=e=>new TextEncoder().encode(e),u=(e,t,n,r)=>{let i=l(r);return{name:e,size:i.length,mimeType:t,previewKind:n,bytes:i}},d=`# Release notes

Delio keeps workspaces, conversations, and attachments on **your** computer.

## What is new

- A file preview panel for markdown, text, images, and PDFs
- Resizable panels that remember their width
- Links that open in the embedded browser: [deliobot.fun](https://deliobot.fun)

## Configuration

Set the provider in \`~/Delio/config.json\`:

\`\`\`json
{
  "provider": "claude-code",
  "workspace": "~/Delio/Agents"
}
\`\`\`

> Migrations are irreversible. No backup of \`delio.db\` is made before an upgrade.

| Kind | Rendered as |
| --- | --- |
| markdown | Rich text |
| text | Monospace |
| image | Bitmap |

1. Open an attachment
2. Read the preview
3. Open it externally when you need the full application
`,f=`2026-09-13T09:12:04.118Z  info   provider.claude-code   session started  id=sess_8f31c2
2026-09-13T09:12:04.402Z  debug  ipc.attachments        preview requested  name=RELEASE-NOTES.md kind=markdown bytes=1043
2026-09-13T09:12:05.907Z  warn   team-api.host          adapter v2 client asked for a v3 field; the response keeps the v2 shape and drops "routines"
2026-09-13T09:12:06.311Z  error  provider.codex         spawn failed  code=ENOENT  path=/usr/local/bin/codex
  retry 1 of 3 in 500 ms
  retry 2 of 3 in 1000 ms
2026-09-13T09:12:08.044Z  info   provider.codex         ready  pid=48122
2026-09-13T09:12:08.049Z  info   db.migrations          schema v14 is current; no migration ran
`,p=`import type { ClientAgentSummary } from "./agents";

/** Team API v1-v3 call an agent a "bot". Translate on the wire only. */
export function toWireAgent(agent: ClientAgentSummary) {
  return { botId: agent.id, name: agent.name, workspace: agent.workspacePath };
}
`,m=`{
  "sources": 8,
  "verified": 7,
  "needsReview": 1
}
`,h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" rx="12" fill="#12141a" />
  <rect x="24" y="32" width="120" height="56" rx="10" fill="#2f6df6" />
  <rect x="176" y="112" width="120" height="56" rx="10" fill="#f6a62f" />
  <path d="M144 60 H210 V112" stroke="#8d94a5" stroke-width="3" fill="none" />
  <text x="84" y="66" fill="#ffffff" font-family="sans-serif" font-size="14" text-anchor="middle">Renderer</text>
  <text x="236" y="146" fill="#12141a" font-family="sans-serif" font-size="14" text-anchor="middle">Main</text>
</svg>
`,g=()=>{let e=new Uint8Array(16680);for(let t=0;t<40;t+=1)e.set([255,251,144,0],t*417);return e},_=()=>e({"xl/workbook.xml":t(`<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr date1904="1"/><sheets><sheet name="Operating plan" sheetId="1" r:id="rId1"/><sheet name="Regional view" sheetId="2" r:id="rId2"/></sheets></workbook>`),"xl/_rels/workbook.xml.rels":t(`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`),"xl/styles.xml":t(`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="165" formatCode="0.0%"/><numFmt numFmtId="166" formatCode="yyyy-mm-dd"/><numFmt numFmtId="167" formatCode="h:mm"/></numFmts><cellXfs count="4"><xf numFmtId="0"/><xf numFmtId="165"/><xf numFmtId="166"/><xf numFmtId="167"/></cellXfs></styleSheet>`),"xl/worksheets/sheet1.xml":t(`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Workstream</t></is></c><c r="B1" t="inlineStr"><is><t>Owner</t></is></c><c r="C1" t="inlineStr"><is><t>Status</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Product QA</t></is></c><c r="B2" t="inlineStr"><is><t>Builder</t></is></c><c r="C2" t="inlineStr"><is><t>Ready</t></is></c></row><row r="3"><c r="A3" t="inlineStr"><is><t>Evidence</t></is></c><c r="B3" t="inlineStr"><is><t>Research</t></is></c><c r="C3" t="inlineStr"><is><t>In review</t></is></c></row></sheetData></worksheet>`),"xl/worksheets/sheet2.xml":t(`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Region</t></is></c><c r="B1" t="inlineStr"><is><t>Activation</t></is></c><c r="C1" t="inlineStr"><is><t>Date</t></is></c><c r="D1" t="inlineStr"><is><t>Time</t></is></c><c r="E1" t="inlineStr"><is><t>Empty</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>North</t></is></c><c r="B2" s="1"><v>0.55</v></c><c r="C2" s="2"><v>0</v></c><c r="D2" s="3"><v>0.5</v></c><c r="E2" s="1"/></row></sheetData></worksheet>`)});function v(){let n=[[`Dollar prefix`,1234.5,`"$"#,##0.00`],[`Spaced prefix`,1234.5,`"USD "0.00`],[`Prefix and percent`,.125,`"Gain "0.0%`],[`Suffix`,2.5,`0.00" kg"`],[`Number`,1234.5,`#,##0.00`],[`Percentage`,.125,`0.0%`],[`Scientific fallback`,1234.5,`0.00E+00`],[`Quoted percent prefix`,1,`"% "0.00`],[`Date`,45292,`yyyy-mm-dd`],[`Time`,.5,`h:mm`],[`Negative prefix`,-1234.5,`"$"#,##0.00`],[`Text only`,1234.5,`"Total"`]],r=Array.from(new Set(n.map(([,,e])=>e))),i=[],a=[];for(let[e,[t,o,s]]of n.entries()){let n=String.fromCharCode(65+e),c=r.indexOf(s)+1;i.push(`<c t="inlineStr" r="${n}1"><is><t>${t}</t></is></c>`),a.push(`<c s="${c}" r="${n}2"><v>${o}</v></c>`)}let o=`http://schemas.openxmlformats.org`,s=`${o}/spreadsheetml/2006/main`,c=`${o}/officeDocument/2006/relationships`,l=e=>{let n=Object.entries(e).map(([e,t],n)=>`<Relationship Id="rId${n+1}" Target="${t}" Type="${c}/${e}"/>`);return t(`<Relationships xmlns="${o}/package/2006/relationships">${n.join(``)}</Relationships>`)},u=Object.entries({workbook:`sheet.main`,styles:`styles`,"worksheets/sheet1":`worksheet`}).map(([e,t])=>`<Override PartName="/xl/${e}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${t}+xml"/>`),d=r.map((e,t)=>`<numFmt numFmtId="${164+t}" formatCode="${e.replaceAll(`"`,`&quot;`)}"/>`),f=r.map((e,t)=>`<xf applyNumberFormat="1" numFmtId="${164+t}"/>`);return e({"[Content_Types].xml":t(`<Types xmlns="${o}/package/2006/content-types">
      <Default Extension="xml" ContentType="application/xml"/>
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      ${u.join(``)}</Types>`),"_rels/.rels":l({officeDocument:`xl/workbook.xml`}),"xl/_rels/workbook.xml.rels":l({worksheet:`worksheets/sheet1.xml`,styles:`styles.xml`}),"xl/workbook.xml":t(`<workbook xmlns:r="${c}" xmlns="${s}">
      <sheets><sheet sheetId="1" name="Literal prefixes" r:id="rId1"/></sheets></workbook>`),"xl/worksheets/sheet1.xml":t(`<worksheet xmlns="${s}"><sheetData>
      <row r="1">${i.join(``)}</row><row r="2">${a.join(``)}</row>
      </sheetData></worksheet>`),"xl/styles.xml":t(`<styleSheet xmlns="${s}">
      <numFmts count="${d.length}">${d.join(``)}</numFmts>
      <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
      <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
      <borders count="1"><border/></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
      <cellXfs count="${f.length+1}"><xf numFmtId="0"/>${f.join(``)}</cellXfs>
      <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
      </styleSheet>`)})}var y=`xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"`,b=()=>e({"word/document.xml":t(`<?xml version="1.0"?><w:document ${y}><w:body><w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Launch review</w:t></w:r></w:p><w:p><w:r><w:t xml:space="preserve">The release is </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>ready</w:t></w:r><w:r><w:t xml:space="preserve"> after the </w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>final checks</w:t></w:r><w:r><w:t>.</w:t></w:r></w:p><w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Open items</w:t></w:r></w:p><w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Confirm the store listing</w:t></w:r></w:p><w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Send the partner email</w:t></w:r></w:p><w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Steps</w:t></w:r></w:p><w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr></w:pPr><w:r><w:t>Tag the build</w:t></w:r></w:p><w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr></w:pPr><w:r><w:t>Publish the notes</w:t></w:r></w:p><w:tbl><w:tr><w:trPr><w:tblHeader/></w:trPr><w:tc><w:p><w:r><w:t>Area</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Owner</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>Desktop</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Builder</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:tcPr><w:gridSpan w:val="2"/></w:tcPr><w:p><w:r><w:rPr><w:strike/></w:rPr><w:t>Mobile moved to next week</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>`),"word/styles.xml":t(`<?xml version="1.0"?><w:styles ${y}><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/></w:style></w:styles>`),"word/numbering.xml":t(`<?xml version="1.0"?><w:numbering ${y}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl></w:abstractNum><w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`)}),x=u(`RELEASE-NOTES.md`,`text/markdown`,`markdown`,d),S=u(`import-review.md`,`text/markdown`,`markdown`,[`# Import review`,``,`Check the number of records in each batch before the import.`,``,...Array.from({length:120},(e,t)=>[`## Batch ${t+1}`,``,`**Expected result** All records have a name and a valid ID.`,``,`\`\`\`ts batch-${t+1}.ts`,`const rows = readBatch(${t+1});`,`for (const row of rows) {`,`  if (!row.id || !row.name) {`,`    report(row);`,`  }`,`}`,"```",``]).flat(),`## End of review`,``,`Keep the [import guide][guide] with the report.`,``,`[guide]: https://deliobot.fun/docs`].join(`
`)),C=u(`NOTES.md`,`text/markdown`,`markdown`,`## Today

Ask the agent to summarize the thread.
`),w=u(`provider-session.log`,`text/plain`,`text`,f),T=u(`current-agent-keys.ts`,`text/typescript`,`text`,p),E=u(`evidence-map.json`,`application/json`,`text`,m),D=u(`trust-boundary.svg`,`image/svg+xml`,`image`,h),O=u(`invoice-2026-09.pdf`,`application/pdf`,`pdf`,i()),k={name:`standup-recap.mp3`,mimeType:`audio/mpeg`,previewKind:`audio`,bytes:g(),size:g().byteLength};function A(e,t){return{bytes:t,name:e,size:t.byteLength,previewKind:`spreadsheet`,mimeType:`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`}}var j=A(`operating-plan.xlsx`,_()),M=A(`literal-prefixes.xlsx`,v()),N=b(),P={name:`launch-review.docx`,size:N.byteLength,mimeType:`application/vnd.openxmlformats-officedocument.wordprocessingml.document`,previewKind:`document`,bytes:N},F=u(`weekly-signups.html`,`text/html`,`text`,c);function I(){let[e,t]=r(),i=!0;return n(()=>{i=!1}),s(c).then(e=>{i&&t(e)}),e}var L={name:`archive.zip`,size:69632,mimeType:`application/zip`,previewKind:`none`,bytes:null},R=[x,w,T,E,D,O,k,j,P,F];function z(e){let t=e.replaceAll(`\\`,`/`).split(`/`).pop();return R.find(e=>e.name===t)??null}export{k as AUDIO_PREVIEW,P as DOCX_PREVIEW,D as IMAGE_PREVIEW,x as MARKDOWN_PREVIEW,S as MARKDOWN_REVIEW_PREVIEW,C as MARKDOWN_SHORT_PREVIEW,O as PDF_PREVIEW,F as SIGNUPS_PREVIEW,T as SOURCE_PREVIEW,w as TEXT_PREVIEW,L as UNSUPPORTED_PREVIEW,R as WORKSPACE_FILE_PREVIEWS,M as XLSX_LITERAL_PREFIXES_PREVIEW,j as XLSX_PREVIEW,I as createSignupsPage,z as filePreviewForPath};