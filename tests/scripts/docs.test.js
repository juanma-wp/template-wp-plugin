'use strict';

const { describe, it } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { spawnSync } = require( 'child_process' );
const {
	parseFrontmatter,
	extractFeatureFaqs,
	loadFeatures,
	featureListMarkdown,
	listingFeatures,
} = require( '../../bin/lib/feature-docs' );

const ROOT = path.resolve( __dirname, '..', '..' );

describe( 'feature docs parser', () => {
	it( 'reads frontmatter and FAQ entries from a feature file', () => {
		const parsed = parseFrontmatter( `---
title: Settings page
summary: Save a message.
order: 10
listing: true
---

Body text.

## FAQ

### Where is the setting?

On the settings screen.
` );
		assert.equal( parsed.data.title, 'Settings page' );
		assert.equal( parsed.data.order, 10 );
		assert.equal( parsed.data.listing, true );
		const faqs = extractFeatureFaqs( parsed.body );
		assert.equal( faqs.length, 1 );
		assert.equal( faqs[ 0 ].question, 'Where is the setting?' );
		assert.match( faqs[ 0 ].answer, /settings screen/ );
	} );

	it( 'loads the sample plugin features in order', () => {
		const features = loadFeatures( ROOT );
		assert.ok( features.length >= 3 );
		assert.equal( features[ 0 ].slug, 'settings-page' );
		const markdown = featureListMarkdown( features );
		for ( const feature of listingFeatures( features ) ) {
			assert.match( markdown, new RegExp( feature.title.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' ) ) );
		}
	} );
} );

describe( 'docs sync check', () => {
	it( 'passes for the current repository listing', () => {
		const result = spawnSync( process.execPath, [ 'bin/check-docs-sync.js' ], {
			cwd: ROOT,
			encoding: 'utf8',
		} );
		assert.equal( result.status, 0, result.stderr || result.stdout );
	} );

	it( 'fails when README.md drifts from a feature summary', () => {
		const tmp = fs.mkdtempSync( path.join( os.tmpdir(), 'docs-sync-' ) );
		fs.cpSync( ROOT, tmp, {
			recursive: true,
			filter: ( source ) => {
				const relative = path.relative( ROOT, source );
				return ! relative.startsWith( 'node_modules' ) &&
					! relative.startsWith( 'vendor' ) &&
					! relative.startsWith( 'docs-site/node_modules' ) &&
					! relative.startsWith( '.git' );
			},
		} );
		const readmePath = path.join( tmp, 'README.md' );
		fs.writeFileSync(
			readmePath,
			fs.readFileSync( readmePath, 'utf8' ).replace(
				'Save a sample message from Settings → Sample Plugin.',
				'This summary drifted.'
			)
		);
		const result = spawnSync( process.execPath, [ 'bin/check-docs-sync.js' ], {
			cwd: tmp,
			encoding: 'utf8',
		} );
		assert.notEqual( result.status, 0 );
		assert.match( result.stderr, /README\.md is missing feature line/ );
	} );
} );

describe( 'docs site content check', () => {
	it( 'passes when docs-site contains only allowed config', () => {
		const result = spawnSync( process.execPath, [ 'bin/check-docs-site-content.js' ], {
			cwd: ROOT,
			encoding: 'utf8',
		} );
		assert.equal( result.status, 0, result.stderr || result.stdout );
	} );
} );

describe( 'docs site prepare', () => {
	it( 'rewrites GitHub markdown links for the site copy', () => {
		const result = spawnSync( process.execPath, [ 'bin/prepare-docs-site.js' ], {
			cwd: ROOT,
			encoding: 'utf8',
		} );
		assert.equal( result.status, 0, result.stderr || result.stdout );
		const home = fs.readFileSync(
			path.join( ROOT, 'docs-site', 'src', 'content', 'docs', 'index.md' ),
			'utf8'
		);
		assert.match( home, /\[Getting started\]\(getting-started\/\)/ );
		assert.doesNotMatch( home, /getting-started\.md/ );
		const feature = fs.readFileSync(
			path.join( ROOT, 'docs-site', 'src', 'content', 'docs', 'features', 'settings-page.md' ),
			'utf8'
		);
		assert.match( feature, /\[Configuration\]\(\.\.\/\.\.\/configuration\/\)/ );
	} );
} );
