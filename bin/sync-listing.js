#!/usr/bin/env node
/**
 * Rewrite the README feature list from docs/features.
 * Does not rewrite readme.txt prose; run check-docs-sync.js after editing the listing.
 */

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { ROOT, loadFeatures, featureListMarkdown } = require( './lib/feature-docs' );

const START = '<!-- docs-features:start -->';
const END = '<!-- docs-features:end -->';

function main() {
	const readmePath = path.join( ROOT, 'README.md' );
	const readme = fs.readFileSync( readmePath, 'utf8' );
	const block = `${ START }\n${ featureListMarkdown( loadFeatures( ROOT ) ) }\n${ END }`;

	let next;
	if ( readme.includes( START ) && readme.includes( END ) ) {
		next = readme.replace( new RegExp( `${ START }[\\s\\S]*?${ END }` ), block );
	} else if ( /^## Features\s*$/m.test( readme ) ) {
		next = readme.replace( /^## Features\s*$/m, `## Features\n\n${ block }` );
	} else {
		next = `${ readme.trimEnd() }\n\n## Features\n\n${ block }\n`;
	}

	if ( next !== readme ) {
		fs.writeFileSync( readmePath, next );
		process.stdout.write( 'Updated the README.md feature list from docs/features.\n' );
		return;
	}

	process.stdout.write( 'README.md feature list already matches docs/features.\n' );
}

main();
