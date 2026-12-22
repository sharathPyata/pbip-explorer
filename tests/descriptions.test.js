// Descriptions on columns, measures and calculation items, and a hierarchy's levels, read the same
// from TMDL (/// lines above the object) and model.bim (TMSL description, text or an array of lines).
'use strict';
const { loadApp, eq, suite } = require('./harness');
const { tests, test } = suite();

const TMDL = [
  '/// One row per order line.',
  'table Sales',
  '\tlineageTag: 1',
  '',
  '\t/// Sales minus cost.',
  '\t/// Before tax.',
  "\tmeasure 'Gross Profit' = ```",
  '\t\t\t/// not a description, a comment in the DAX',
  '\t\t\tSUM(Sales[Amount])',
  '\t\t\t```',
  '\t\tformatString: 0',
  '',
  '\tmeasure Orders = COUNTROWS(Sales)',
  '',
  '\t/// What the customer paid.',
  '\tcolumn Amount',
  '\t\tdataType: double',
  '',
  '\t/// The month it was ordered in.',
  "\tcolumn 'Order Month' = FORMAT(Sales[Date], \"mmm\")",
  '',
  '\tcolumn Date',
  '\t\tdataType: dateTime',
  '',
  '\t/// Year down to day.',
  "\thierarchy 'Order Date'",
  '\t\tlevel Year',
  '\t\t\tcolumn: Date',
  "\t\tlevel 'Month name'",
  "\t\t\tcolumn: 'Order Month'",
  '',
  '\thierarchy Region',
  '',
].join('\n');

const BIM = { model: { tables: [{
  name: 'Sales', description: 'One row per order line.',
  columns: [
    { name: 'Amount', dataType: 'double', description: 'What the customer paid.' },
    { name: 'Order Month', type: 'calculated', expression: 'FORMAT(Sales[Date], "mmm")', description: ['The month it', 'was ordered in.'] },
    { name: 'Date', dataType: 'dateTime' },
  ],
  measures: [{ name: 'Gross Profit', expression: 'SUM(Sales[Amount])', description: 'Sales minus cost.' }, { name: 'Orders', expression: 'COUNTROWS(Sales)' }],
  hierarchies: [{ name: 'Order Date', levels: [{ ordinal: 1, name: 'Month name', column: 'Order Month' }, { ordinal: 0, name: 'Year', column: 'Date' }] }, { name: 'Region' }],
}] } };

const LEVELS = [
  { name: 'Order Date', levels: [{ name: 'Year', column: 'Date' }, { name: 'Month name', column: 'Order Month' }] },
  { name: 'Region', levels: [] },
];
const byName = list => Object.fromEntries(list.map(x => [x.name, x.description]));

test('TMDL: the /// lines above a column, a measure or the table are its description', () => {
  const t = loadApp(['parseTable']).parseTable(TMDL);
  eq(t.description, 'One row per order line.', 'table');
  eq(byName(t.measures), { 'Gross Profit': 'Sales minus cost. Before tax.', Orders: '' }, 'measures');
  eq(byName(t.columns), { Amount: 'What the customer paid.', 'Order Month': 'The month it was ordered in.', Date: '' }, 'columns');
});

test('TMDL: a calculation item keeps its description', () => {
  const t = loadApp(['parseTable']).parseTable(['table Time', '\tcalculationGroup', '',
    '\t\t/// From January 1.', '\t\tcalculationItem YTD = CALCULATE(SELECTEDMEASURE())', '', '\t\tcalculationItem Current = SELECTEDMEASURE()'].join('\n'));
  eq(byName(t.calcItems), { YTD: 'From January 1.', Current: '' }, 'calculation items');
});

test('TMDL: a hierarchy keeps its levels in order, with the column of each', () => {
  const t = loadApp(['parseTable']).parseTable(TMDL);
  eq(t.hierLevels, LEVELS, 'levels');
  eq(t.hierarchies, ['Order Date', 'Region'], 'names');
  eq(t.hierColumnRefs, ['Date', 'Order Month'], 'columns the levels use');
});

test('model.bim: the same descriptions and levels', () => {
  const [t] = loadApp(['parseTmslModel']).parseTmslModel(BIM).tables;
  eq(byName(t.measures), { 'Gross Profit': 'Sales minus cost.', Orders: '' }, 'measures');
  eq(byName(t.columns), { Amount: 'What the customer paid.', 'Order Month': 'The month it\nwas ordered in.', Date: '' }, 'columns');
  eq(t.hierLevels, LEVELS, 'levels');
});

module.exports = tests;
