#!/usr/bin/env node
/**
 * Fail when README.md or readme.txt drift from docs/features and docs/faq.md.
 */

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const {
	ROOT,
	loadFeatures,
	listingFeatures,
	allFaqs,
	readmeSection,
	stripMarkdown,
} = require( './lib/feature-docs' );

function fail( errors ) {
	for ( const error of errors ) {
		process.stderr.write( error + '\n' );
	}
	process.exit( 1 );
}

function normalize( value ) {
	return stripMarkdown( value ).toLowerCase();
}

function main() {
	const errors = [];
	const features = loadFeatures( ROOT );
	const listed = listingFeatures( features );
	const readmePath = path.join( ROOT, 'README.md' );
	const pluginReadmePath = path.join( ROOT, 'readme.txt' );
	const changelogPath = path.join( ROOT, 'docs', 'changelog.md' );

	if ( ! listed.length ) {
		errors.push( 'docs/features must contain at least one listing feature with title and summary.' );
	}

	for ( const feature of features ) {
		if ( ! feature.title ) {
			errors.push( `${ path.relative( ROOT, feature.file ) } is missing frontmatter title.` );
		}
		if ( ! feature.summary ) {
			errors.push( `${ path.relative( ROOT, feature.file ) } is missing frontmatter summary.` );
		}
	}

	const readme = fs.existsSync( readmePath ) ? fs.readFileSync( readmePath, 'utf8' ) : '';
	if ( ! readme ) {
		errors.push( 'README.md is missing.' );
	}

	for ( const feature of listed ) {
		const line = `- **${ feature.title }**: ${ feature.summary }`;
		if ( ! readme.includes( line ) ) {
			errors.push( `README.md is missing feature line: ${ line }` );
		}
	}

	const pluginReadme = fs.existsSync( pluginReadmePath )
		? fs.readFileSync( pluginReadmePath, 'utf8' )
		: '';
	if ( ! pluginReadme ) {
		errors.push( 'readme.txt is missing.' );
	}

	const description = readmeSection( pluginReadme, 'Description' );
	if ( ! description ) {
		errors.push( 'readme.txt is missing a Description section.' );
	}
	for ( const feature of listed ) {
		if ( ! description.includes( feature.title ) ) {
			errors.push( `readme.txt Description is missing feature title: ${ feature.title }` );
		}
		if ( ! description.includes( feature.summary ) ) {
			errors.push( `readme.txt Description is missing feature summary: ${ feature.summary }` );
		}
	}

	const faqSection = readmeSection( pluginReadme, 'Frequently Asked Questions' );
	if ( ! faqSection ) {
		errors.push( 'readme.txt is missing a Frequently Asked Questions section.' );
	}
	for ( const faq of allFaqs( ROOT ) ) {
		const question = `= ${ faq.question } =`;
		if ( ! faqSection.includes( question ) ) {
			errors.push( `readme.txt FAQ is missing question: ${ faq.question }` );
		}
		const answer = normalize( faq.answer );
		if ( answer && ! normalize( faqSection ).includes( answer ) ) {
			errors.push( `readme.txt FAQ is missing the answer for: ${ faq.question }` );
		}
	}

	const screenshots = listed.filter( ( feature ) => feature.screenshot );
	if ( screenshots.length ) {
		const shotSection = readmeSection( pluginReadme, 'Screenshots' );
		if ( ! shotSection ) {
			errors.push( 'readme.txt is missing a Screenshots section for documented screenshots.' );
		}
		screenshots.forEach( ( feature, index ) => {
			const file = path.join( ROOT, '.wordpress-org', feature.screenshot );
			if ( ! fs.existsSync( file ) ) {
				errors.push( `Missing WordPress.org screenshot: .wordpress-org/${ feature.screenshot }` );
			}
			const caption = `${ index + 1 }. ${ feature.screenshotCaption }`;
			if ( shotSection && ! shotSection.includes( caption ) ) {
				errors.push( `readme.txt Screenshots is missing caption: ${ caption }` );
			}
		} );
	}

	if ( ! fs.existsSync( changelogPath ) ) {
		errors.push( 'docs/changelog.md is missing.' );
	} else {
		const changelog = fs.readFileSync( changelogPath, 'utf8' );
		const versions = [ ...changelog.matchAll( /^## \[?(\d+\.\d+(?:\.\d+)?)\]?/gm ) ].map(
			( match ) => match[ 1 ]
		);
		const pluginChangelog = readmeSection( pluginReadme, 'Changelog' );
		for ( const version of versions ) {
			if ( ! pluginChangelog.includes( `= ${ version } =` ) ) {
				errors.push( `readme.txt Changelog is missing version ${ version } from docs/changelog.md.` );
			}
		}
	}

	if ( errors.length ) {
		errors.push( 'Update README.md, readme.txt, and .wordpress-org assets so they match docs/features.' );
		fail( errors );
	}

	process.stdout.write( 'README.md and readme.txt match the feature docs.\n' );
}

main();
