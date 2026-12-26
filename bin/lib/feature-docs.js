'use strict';

/**
 * Shared parser for docs/features source-of-truth files.
 * Used by docs sync, listing generation, and the docs site build.
 */

const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..', '..' );
const FEATURES_DIR = path.join( ROOT, 'docs', 'features' );
const FAQ_PATH = path.join( ROOT, 'docs', 'faq.md' );

function parseFrontmatter( raw ) {
	const text = String( raw || '' ).replace( /^\uFEFF/, '' );
	if ( ! text.startsWith( '---\n' ) && ! text.startsWith( '---\r\n' ) ) {
		return { data: {}, body: text };
	}

	const end = text.indexOf( '\n---', 4 );
	if ( end === -1 ) {
		return { data: {}, body: text };
	}

	const yaml = text.slice( 4, end ).replace( /\r/g, '' );
	const body = text.slice( end + 4 ).replace( /^\r?\n/, '' );
	const data = {};

	for ( const line of yaml.split( '\n' ) ) {
		const trimmed = line.trim();
		if ( ! trimmed || trimmed.startsWith( '#' ) ) {
			continue;
		}
		const match = trimmed.match( /^([A-Za-z0-9_]+):\s*(.*)$/ );
		if ( ! match ) {
			continue;
		}
		let value = match[ 2 ].trim();
		if (
			( value.startsWith( '"' ) && value.endsWith( '"' ) ) ||
			( value.startsWith( "'" ) && value.endsWith( "'" ) )
		) {
			value = value.slice( 1, -1 );
		}
		if ( value === 'true' ) {
			data[ match[ 1 ] ] = true;
		} else if ( value === 'false' ) {
			data[ match[ 1 ] ] = false;
		} else if ( /^-?\d+$/.test( value ) ) {
			data[ match[ 1 ] ] = Number( value );
		} else {
			data[ match[ 1 ] ] = value;
		}
	}

	return { data, body };
}

function stripMarkdown( value ) {
	return String( value || '' )
		.replace( /\[([^\]]+)\]\([^)]+\)/g, '$1' )
		.replace( /[*_`]/g, '' )
		.replace( /\s+/g, ' ' )
		.trim();
}

function extractFaqs( body, headingLevel ) {
	const faqs = [];
	const heading = '#'.repeat( headingLevel );
	const nextHeading = new RegExp( `^#{1,${ headingLevel }}\\s+` );
	const lines = String( body || '' ).replace( /\r/g, '' ).split( '\n' );
	let current = null;

	const flush = () => {
		if ( ! current ) {
			return;
		}
		current.answer = current.answer.join( '\n' ).trim();
		if ( current.question && current.answer ) {
			faqs.push( current );
		}
		current = null;
	};

	for ( const line of lines ) {
		if ( line.startsWith( `${ heading } ` ) ) {
			flush();
			current = {
				question: line.slice( heading.length + 1 ).trim(),
				answer: [],
			};
			continue;
		}
		if ( current && nextHeading.test( line ) && ! line.startsWith( `${ heading } ` ) ) {
			flush();
			continue;
		}
		if ( current ) {
			current.answer.push( line );
		}
	}
	flush();
	return faqs;
}

function extractFeatureFaqs( body ) {
	const text = String( body || '' ).replace( /\r/g, '' );
	const marker = text.search( /^## FAQ\s*$/m );
	if ( marker === -1 ) {
		return [];
	}
	return extractFaqs( text.slice( marker ), 3 );
}

function listFeatureFiles( dir ) {
	if ( ! fs.existsSync( dir ) ) {
		return [];
	}
	return fs
		.readdirSync( dir )
		.filter( ( name ) => name.endsWith( '.md' ) && name !== 'README.md' )
		.map( ( name ) => path.join( dir, name ) )
		.sort();
}

function loadFeatures( root ) {
	const base = root || ROOT;
	const dir = path.join( base, 'docs', 'features' );
	return listFeatureFiles( dir ).map( ( file ) => {
		const raw = fs.readFileSync( file, 'utf8' );
		const parsed = parseFrontmatter( raw );
		const slug = path.basename( file, '.md' );
		const title = String( parsed.data.title || '' ).trim();
		const summary = String( parsed.data.summary || '' ).trim();
		return {
			file,
			slug,
			title,
			summary,
			order: Number.isFinite( parsed.data.order ) ? parsed.data.order : 100,
			listing: parsed.data.listing !== false,
			screenshot: String( parsed.data.screenshot || '' ).trim(),
			screenshotCaption: String(
				parsed.data.screenshot_caption || parsed.data.title || ''
			).trim(),
			body: parsed.body,
			faqs: extractFeatureFaqs( parsed.body ),
		};
	} ).sort( ( a, b ) => a.order - b.order || a.slug.localeCompare( b.slug ) );
}

function loadPluginFaqs( root ) {
	const faqPath = path.join( root || ROOT, 'docs', 'faq.md' );
	if ( ! fs.existsSync( faqPath ) ) {
		return [];
	}
	const parsed = parseFrontmatter( fs.readFileSync( faqPath, 'utf8' ) );
	return extractFaqs( parsed.body, 2 );
}

function listingFeatures( features ) {
	return features.filter( ( feature ) => feature.listing && feature.title && feature.summary );
}

function featureListMarkdown( features ) {
	return listingFeatures( features )
		.map( ( feature ) => `- **${ feature.title }**: ${ feature.summary }` )
		.join( '\n' );
}

function allFaqs( root ) {
	const features = loadFeatures( root );
	const faqs = [];
	for ( const faq of loadPluginFaqs( root ) ) {
		faqs.push( faq );
	}
	for ( const feature of features ) {
		for ( const faq of feature.faqs ) {
			faqs.push( faq );
		}
	}
	return faqs;
}

function readmeSection( readme, heading ) {
	const text = String( readme || '' ).replace( /\r/g, '' );
	const start = text.search( new RegExp( `^== ${ heading } ==\\s*$`, 'm' ) );
	if ( start === -1 ) {
		return '';
	}
	const after = text.slice( start );
	const next = after.slice( 1 ).search( /^== .+ ==\s*$/m );
	return next === -1 ? after : after.slice( 0, next + 1 );
}

module.exports = {
	ROOT,
	FEATURES_DIR,
	FAQ_PATH,
	parseFrontmatter,
	stripMarkdown,
	extractFaqs,
	extractFeatureFaqs,
	loadFeatures,
	loadPluginFaqs,
	listingFeatures,
	featureListMarkdown,
	allFaqs,
	readmeSection,
};
