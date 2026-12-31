// Run with: node --test
// The app is a single HTML file, so these tests extract the pure conversion/CSV code
// between the <conversion-rules> markers in index.html and evaluate it. No bundler needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const [, source] = html.match(/\/\/ <conversion-rules>[^\n]*\n([\s\S]*?)\/\/ <\/conversion-rules>/);
const { convertUrl, resultType, resultCode, toCsv, toJson, TYPES } = new Function(`${source}; return { convertUrl, resultType, resultCode, toCsv, toJson, TYPES };`)();

const OLD = 'https://knowledge.exlibrisgroup.com/';
const NEW = 'https://knowledge.ag-software.clarivate.com/';
const ALMA = `${OLD}Alma/Product_Documentation/010Alma_Online_Help_(English)/`;

test('Alma: collapses hierarchy, strips numbers, keeps the anchor and warns about it', () => {
  const r = convertUrl(`${ALMA}050Administration/070Managing_Jobs/020Manual_Jobs_on_Defined_Sets#Manual_Jobs_and_Their_Relevant_Parameters`);
  assert.equal(r.url, `${NEW}alma/en-us/Product_Documentation/Administration/Manual_Jobs_on_Defined_Sets.html#Manual_Jobs_and_Their_Relevant_Parameters`);
  assert.equal(resultType(r), TYPES.pattern);
  assert.equal(r.warnings.length, 1);
});

test('Alma: renamed modules are mapped', () => {
  const r = convertUrl(`${ALMA}070Alma-Summon_Integration/080Other_Configuration/Configuring_a_Custom_URL_for_Electronic_Collections`);
  assert.match(r.url, /Product_Documentation\/Alma_Summon_Integration\/Configuring_a_Custom_URL_for_Electronic_Collections\.html$/);
});

test('Alma: Z39.50 filename and extra anchor warning', () => {
  const r = convertUrl(`${ALMA}050Administration/180Z39.50_Search#x`);
  assert.match(r.url, /Administration\/Z39_50_Search\.html#x$/);
  assert.equal(r.warnings.length, 2);
});

test('Alma: unfamiliar module is a possible match', () => {
  const r = convertUrl(`${ALMA}030Foo/Bar-Baz`);
  assert.equal(r.url, `${NEW}alma/en-us/Product_Documentation/Foo/Bar_Baz.html`);
  assert.equal(resultType(r), TYPES.possible);
});

test('Alma: category page falls back to search', () => {
  const r = convertUrl(`${ALMA}050Administration`);
  assert.equal(resultType(r), TYPES.search);
  assert.equal(r.search.title, 'Administration');
});

test('Primo: drops the English wrapper folder and rewrites encoded characters', () => {
  const base = `${OLD}Primo/Product_Documentation/020Primo_VE/Primo_VE_(English)/`;
  assert.equal(convertUrl(`${base}Back-Office_Guide/Filtering_a_Location%27s_Items_in_Primo_VE`).url,
    `${NEW}primo/en-us/Product_Documentation/020Primo_VE/Back-Office_Guide/Filtering_a_Location_s_Items_in_Primo_VE.html`);
  assert.match(convertUrl(`${base}A/B%3A_C%2C_D`).url, /A\/B__C_D\.html$/);
});

test('Primo: a page with unusual characters is a possible match', () => {
  const r = convertUrl(`${OLD}Primo/Product_Documentation/020Primo_VE/Primo_VE_(English)/A/B(1)`);
  assert.equal(resultType(r), TYPES.possible);
});

test('Release notes: month mapping for Alma and Primo', () => {
  assert.equal(convertUrl(`${OLD}Alma/Release_Notes/2024?mon=202403`).url, `${NEW}alma/en-us/Release_Notes/2024/March_2024.html`);
  assert.equal(convertUrl(`${OLD}Primo/Release_Notes?mon=202411`).url, `${NEW}primo/en-us/Release_Notes/Primo_VE/2024/November.html`);
});

test('Release notes: invalid or missing month falls back to search', () => {
  assert.equal(resultType(convertUrl(`${OLD}Alma/Release_Notes?mon=202413`)), TYPES.search);
  assert.equal(resultType(convertUrl(`${OLD}Alma/Release_Notes`)), TYPES.search);
});

test('Release schedule page maps directly', () => {
  assert.match(convertUrl(`${OLD}Alma/Release_Notes/Release_and_Maintenance_Schedule`).url, /Release_and_Maintenance_Schedule\/Release_and_Maintenance_Schedule\.html$/);
});

test('Unsupported category gets a title search', () => {
  const r = convertUrl(`${OLD}Alma_Specto/Product_Documentation/11_Exhibition_Builder`);
  assert.equal(resultType(r), TYPES.search);
  assert.equal(r.search.url, `${NEW}kp/searchResult.html?search=Exhibition%20Builder`);
});

test('Search skips a segment that cleans to nothing and uses the parent folder', () => {
  const r = convertUrl(`${OLD}Primo/Product_Documentation/020Primo_VE/Primo_VE_(English)`);
  assert.equal(r.search.title, 'Primo VE');
});

test('Invalid and foreign URLs are not converted and get no search link', () => {
  assert.equal(resultType(convertUrl('junk')), TYPES.none);
  assert.equal(resultType(convertUrl('http://example.com/a')), TYPES.none);
});

test('Extra query parameters are reported', () => {
  assert.ok(convertUrl(`${ALMA}050Administration/X?a=1`).notes.some((n) => /query parameters/.test(n)));
});

const HEADER = '"Row","OriginalURL","ResultType","ResultCode","CandidateURL","SearchURL","SearchTitle","Anchor","Warnings","Notes","Error"';

test('CSV: neutral columns, row numbers, separate anchor/warnings/notes/error', () => {
  const rows = [convertUrl(`${ALMA}050Administration/X#frag`), convertUrl(`${OLD}Alma_Specto/Product_Documentation/11_Exhibition_Builder`)];
  const [header, ok, search] = toCsv(rows).split('\r\n');
  assert.equal(header, HEADER);
  assert.match(ok, /^"1","[^"]+","Pattern match","pattern","https:[^"]+","","","#frag","The original section anchor/);
  assert.match(ok, /","Alma hierarchy collapsed\.",""$/);
  assert.match(search, /^"2",.*"Search suggested","search","","[^"]*searchResult[^"]*","Exhibition Builder","","","","No reliable direct-URL rule/);
});

test('CSV: formula guard and quote escaping', () => {
  const [, row] = toCsv([convertUrl('=HYPERLINK("x")')]).split('\r\n'); // not a URL, so it becomes a failure row echoing the input
  assert.ok(row.startsWith(`"1","'=HYPERLINK(""x"")","Not converted","none"`));
});

test('JSON: same records, arrays preserved, missing values are null', () => {
  const rows = [convertUrl(`${ALMA}050Administration/X#frag`), convertUrl('junk')];
  const [ok, bad] = JSON.parse(toJson(rows));
  assert.equal(ok.resultCode, 'pattern');
  assert.equal(ok.anchor, '#frag');
  assert.ok(Array.isArray(ok.warnings) && ok.warnings.length === 1);
  assert.equal(ok.searchUrl, null);
  assert.deepEqual([bad.row, bad.resultCode, bad.error, bad.candidateUrl, bad.warnings], [2, 'none', 'Invalid URL', null, []]);
});

test('Result codes match their labels', () => {
  assert.equal(resultCode(convertUrl(`${ALMA}030Foo/Bar`)), 'possible');
  assert.equal(TYPES[resultCode(convertUrl(`${ALMA}030Foo/Bar`))], 'Possible match');
});
