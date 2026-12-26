#!/usr/bin/env node
/**
 * Fail when docs-site contains committed documentation content.
 * Site config, theme, and build glue are allowed. Markdown pages belong in docs/.
 */

'use strict';

const { spawnSync } = require( 'child_process' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );

const ALLOWED = new Set( [
	'docs-site/.gitignore',
	'docs-site/astro.config.mjs',
	'docs-site/package.json',
	'docs-site/package-lock.json',
	'docs-site/tsconfig.json',
	'docs-site/public/favicon.svg',
	'docs-site/src/content.config.ts',
] );

function listedFiles() {
	const result = spawnSync( 'git', [ 'ls-files', '-z', 'docs-site' ], {
		cwd: ROOT,
		encoding: 'utf8',
	} );
	if ( result.status !== 0 ) {
		process.stderr.write( result.stderr || 'git ls-files failed.\n' );
		process.exit( 1 );
	}
	return result.stdout.split( '\0' ).filter( Boolean );
}

function main() {
	const errors = [];
	for ( const file of listedFiles() ) {
		if ( ALLOWED.has( file ) ) {
			continue;
		}
		errors.push( `docs-site contains a file outside the allowed config: ${ file }` );
	}

	if ( errors.length ) {
		for ( const error of errors ) {
			process.stderr.write( error + '\n' );
		}
		process.stderr.write( 'Keep documentation content in docs/. docs-site/ may contain only site config, theme, and build glue.\n' );
		process.exit( 1 );
	}

	process.stdout.write( 'docs-site contains only allowed config files.\n' );
}

main();
