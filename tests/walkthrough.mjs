import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(15000)
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const home = 'http://127.0.0.1:3100'
  await page.goto(home, { waitUntil: 'networkidle' })
  await button('auth-service').click()
  await link('Use this incident').click()
  await page.waitForURL('**/input?demo=true&sample=2')
  await page.locator('input[placeholder="checkout-api"]').waitFor()
  await button('Generate postmortem').click()
  await page.getByRole('heading', { name: 'auth-service' }).waitFor()
  await page.getByText('Notes draft · no model call').waitFor()
  await page.getByText('Compare the draft with source notes').click()
  await page.getByRole('searchbox').fill('09:44')
  await page.getByText('Timeline · 1', { exact: true }).waitFor()
  await page.getByRole('textbox', { name: /Owner for/ }).first().fill('@on-call')
  await button('Add action').click()
  await page.getByRole('textbox', { name: 'Action 3', exact: true }).fill('Test recovery')
  assert.equal(await page.getByRole('textbox', { name: /Owner for/ }).count(), 3)

  assert.deepEqual(errors, [])
  console.log('Production walkthrough passed')
} finally {
  await browser.close()
}
