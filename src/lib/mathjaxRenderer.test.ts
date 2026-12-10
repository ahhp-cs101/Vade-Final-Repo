import test from 'node:test';
import assert from 'node:assert/strict';
import { compileTeXToSvgAst } from './mathjaxRenderer';

test('compileTeXToSvgAst compiles inline fractions, chemistry, and matrices into SVG AST nodes offline', () => {
  const fracSvg = compileTeXToSvgAst('\\frac{1}{2} + \\sqrt{x}', false);
  assert.equal(fracSvg.type, 'element');
  if (fracSvg.type === 'element') {
    assert.equal(fracSvg.tag, 'svg');
    assert.equal(fracSvg.attrs.xmlns, 'http://www.w3.org/2000/svg');
    assert.ok(fracSvg.children.length > 0);
  }

  // mhchem chemistry formula via AllPackages
  const chemSvg = compileTeXToSvgAst('\\ce{H2O + CO2 <-> H2CO3}', true);
  assert.equal(chemSvg.type, 'element');
  if (chemSvg.type === 'element') {
    assert.equal(chemSvg.tag, 'svg');
  }

  // Matrix / pmatrix layout
  const matrixSvg = compileTeXToSvgAst('\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}', true);
  assert.equal(matrixSvg.type, 'element');
  if (matrixSvg.type === 'element') {
    assert.equal(matrixSvg.tag, 'svg');
  }

  // Malformed / incomplete TeX produces an accessible SVG error node without throwing
  const malformed = compileTeXToSvgAst('\\frac{1', false);
  assert.equal(malformed.type, 'element');
  if (malformed.type === 'element') {
    assert.equal(malformed.tag, 'svg');
  }
});
