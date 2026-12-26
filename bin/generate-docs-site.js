#!/usr/bin/env node
/**
 * Generate Starlight pages from docs/features, docs/faq.md, and CHANGELOG.md.
 */

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const {
	ROOT,
	loadFeatures,
	allFaqs,
	parseFrontmatter,
} = require( './lib/feature-docs' );

const DOCS = path.join( ROOT, 'docs-site', 'src', 'content', 'docs' );
const FEATURES_OUT = path.join( DOCS, 'features' );

function ensureDir( dir ) {
	fs.mkdirSync( dir, { recursive: true } );
}

function writeFile( file, contents ) {
	ensureDir( path.dirname( file ) );
	fs.writeFileSync( file, contents );
}

function yamlEscape( value ) {
	return String( value || '' ).replace( /\\/g, '\\\\' ).replace( /"/g, '\\"' );
}

function starlightFeature( feature ) {
	return `---
title: "${ yamlEscape( feature.title ) }"
description: "${ yamlEscape( feature.summary ) }"
sidebar:
  order: ${ feature.order }
---

${ feature.body.trim() }
`;
}

function faqPage( faqs ) {
	const body = faqs
		.map( ( faq ) => `## ${ faq.question }\n\n${ faq.answer.trim() }\n` )
		.join( '\n' );
	return `---
title: FAQ
description: Answers to common questions about Sample Plugin.
---

${ body }`;
}

function changelogPage() {
	const changelogPath = path.join( ROOT, 'CHANGELOG.md' );
	if ( fs.existsSync( changelogPath ) ) {
		const parsed = parseFrontmatter( fs.readFileSync( changelogPath, 'utf8' ) );
		const body = parsed.body.replace( /^# Changelog\s*/, '' ).trim();
		return `---
title: Changelog
description: User-facing changes in Sample Plugin.
---

${ body }
`;
	}

	return `---
title: Changelog
description: User-facing changes in Sample Plugin.
---

See the Changelog section of \`readme.txt\`.
`;
}

function clearGeneratedFeatures() {
	ensureDir( FEATURES_OUT );
	for ( const name of fs.readdirSync( FEATURES_OUT ) ) {
		if ( name.endsWith( '.md' ) ) {
			fs.unlinkSync( path.join( FEATURES_OUT, name ) );
		}
	}
}

function main() {
	if ( ! fs.existsSync( path.join( ROOT, 'docs-site' ) ) ) {
		process.stderr.write( 'docs-site/ is missing.\n' );
		process.exit( 1 );
	}

	clearGeneratedFeatures();
	for ( const feature of loadFeatures( ROOT ) ) {
		writeFile( path.join( FEATURES_OUT, `${ feature.slug }.md` ), starlightFeature( feature ) );
	}
	writeFile( path.join( FEATURES_OUT, '.gitkeep' ), '' );
	writeFile( path.join( DOCS, 'faq.md' ), faqPage( allFaqs( ROOT ) ) );
	writeFile( path.join( DOCS, 'changelog.md' ), changelogPage() );
	process.stdout.write( 'Generated docs-site pages from feature docs.\n' );
}

main();
