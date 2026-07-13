import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CATEGORY_REGISTRY,
  categoryFor,
  defaultIconForCategory,
  isCategory,
} from '../lib/data/format';

test('every category has complete presentation metadata', () => {
  assert.ok(CATEGORY_REGISTRY.length >= 15);
  for (const category of CATEGORY_REGISTRY) {
    assert.match(category.color, /^#[0-9A-F]{6}$/i);
    assert.match(category.iconBackground, /^#[0-9A-F]{6}$/i);
    assert.ok(category.folder);
    assert.ok(category.defaultIcon);
    assert.ok(category.iconOptions.includes(category.defaultIcon));
  }
});

test('category validation accepts only configured marketplace categories', () => {
  assert.equal(isCategory('前端 / UI'), true);
  assert.equal(isCategory('不存在的分类'), false);
  assert.equal(isCategory(undefined), false);
});

test('legacy icon fallback follows the selected category', () => {
  const category = categoryFor('数据库');
  assert.equal(defaultIconForCategory('数据库'), category.defaultIcon);
  assert.notEqual(defaultIconForCategory('数据库'), defaultIconForCategory('设计审美'));
});
