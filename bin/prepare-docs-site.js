#!/usr/bin/env node
/**
 * Copy docs/ into the Starlight content directory at build time.
 * The copied tree is generated and must not be committed.
 */

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { parseFrontmatter } = require( './lib/feature-docs' );

const ROOT = path.resolve( __dirname, '..' );
const SOURCE = path.join( ROOT, 'docs' );
const DEST = path.join( ROOT, 'docs-site', 'src', 'content', 'docs' );

function walk( dir, files ) {
	for ( const entry of fs.readdirSync( dir, { withFileTypes: true } ) ) {
		const full = path.join( dir, entry.name );
		if ( entry.isDirectory() ) {
			walk( full, files );
			continue;
		}
		files.push( full );
	}
}

function siteSlug( relativePath ) {
	const withoutExt = relativePath.replace( /\.md$/i, '' );
	if ( withoutExt === 'index' ) {
		return '';
	}
	if ( withoutExt === 'ARCHITECTURE' ) {
		return 'architecture';
	}
	return withoutExt;
}

function destRelative( relativePath ) {
	if ( relativePath === 'ARCHITECTURE.md' ) {
		return 'architecture.md';
	}
	return relativePath;
}

function firstHeading( body ) {
	const match = String( body || '' ).match( /^#\s+(.+)$/m );
	return match ? match[ 1 ].trim() : '';
}

function stripFirstHeading( body ) {
	return String( body || '' ).replace( /^\s*#\s+.+\n+/, '' );
}

function yamlEscape( value ) {
	return String( value || '' ).replace( /\\/g, '\\\\' ).replace( /"/g, '\\"' );
}

function relativeSiteLink( fromRelative, targetRelative, hash ) {
	const fromSlug = siteSlug( fromRelative );
	const targetSlug = siteSlug( targetRelative );
	const fromDepth = fromSlug === '' ? 0 : fromSlug.split( '/' ).length;
	const targetParts = targetSlug === '' ? [] : targetSlug.split( '/' );
	let href = '../'.repeat( fromDepth );
	if ( targetParts.length ) {
		href += `${ targetParts.join( '/' ) }/`;
	} else if ( ! href ) {
		href = './';
	}
	if ( hash ) {
		href += `#${ hash }`;
	}
	return href;
}

function rewriteLinks( markdown, fromRelative ) {
	return markdown.replace( /\[([^\]]+)\]\(([^)]+)\)/g, ( match, text, href ) => {
		if ( /^[a-z]+:/i.test( href ) || href.startsWith( '#' ) || href.startsWith( '/' ) ) {
			return match;
		}
		const hashIndex = href.indexOf( '#' );
		const pathPart = hashIndex === -1 ? href : href.slice( 0, hashIndex );
		const hash = hashIndex === -1 ? '' : href.slice( hashIndex + 1 );
		if ( ! pathPart.endsWith( '.md' ) ) {
			return match;
		}
		const resolved = path.posix.normalize(
			path.posix.join( path.posix.dirname( fromRelative.replace( /\\/g, '/' ) ), pathPart )
		);
		if ( resolved.startsWith( '..' ) ) {
			return match;
		}
		return `[${ text }](${ relativeSiteLink( fromRelative, resolved, hash ) })`;
	} );
}

function siteMarkdown( relativePath, raw ) {
	const parsed = parseFrontmatter( raw );
	const title = String( parsed.data.title || firstHeading( parsed.body ) || path.basename( relativePath, '.md' ) );
	let body = parsed.body;
	if ( firstHeading( body ) ) {
		body = stripFirstHeading( body );
	}
	body = rewriteLinks( body, relativePath );
	const lines = [
		'---',
		`title: "${ yamlEscape( title ) }"`,
	];
	if ( parsed.data.summary ) {
		lines.push( `description: "${ yamlEscape( parsed.data.summary ) }"` );
	}
	if ( Number.isFinite( parsed.data.order ) ) {
		lines.push( 'sidebar:' );
		lines.push( `  order: ${ parsed.data.order }` );
	}
	lines.push( '---', '', body.trim(), '' );
	return lines.join( '\n' );
}

function rmDir( dir ) {
	if ( fs.existsSync( dir ) ) {
		fs.rmSync( dir, { recursive: true, force: true } );
	}
}

function main() {
	if ( ! fs.existsSync( SOURCE ) ) {
		process.stderr.write( 'docs/ is missing.\n' );
		process.exit( 1 );
	}

	rmDir( DEST );
	fs.mkdirSync( DEST, { recursive: true } );

	const files = [];
	walk( SOURCE, files );
	let copied = 0;
	for ( const file of files ) {
		const relative = path.relative( SOURCE, file );
		if ( ! relative.endsWith( '.md' ) ) {
			continue;
		}
		if ( path.basename( relative ) === 'README.md' ) {
			continue;
		}
		const raw = fs.readFileSync( file, 'utf8' );
		const outRelative = destRelative( relative );
		const outFile = path.join( DEST, outRelative );
		fs.mkdirSync( path.dirname( outFile ), { recursive: true } );
		fs.writeFileSync( outFile, siteMarkdown( relative, raw ) );
		copied++;
	}

	process.stdout.write( `Prepared ${ copied } docs pages from docs/.\n` );
}

main();
