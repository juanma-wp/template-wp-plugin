#!/usr/bin/env node
/**
 * Rewrites template placeholders and removes the init tooling.
 *
 * Interactive when stdin is a TTY and flags are incomplete.
 * Flag-driven for agents and CI.
 */

'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const readline = require( 'readline' );

const ROOT = path.resolve( __dirname, '..' );

const SKIP_DIRS = new Set( [
	'.git',
	'node_modules',
	'vendor',
	'playwright-report',
	'test-results',
	'dist',
	'.astro',
] );

const TEXT_EXT = new Set( [
	'.php',
	'.js',
	'.jsx',
	'.json',
	'.md',
	'.mdx',
	'.txt',
	'.xml',
	'.yml',
	'.yaml',
	'.neon',
	'.dist',
	'.scss',
	'.css',
	'.svg',
	'.html',
	'.astro',
	'.mjs',
	'.cjs',
	'.ts',
	'.mts',
	'.pot',
	'.editorconfig',
	'.gitignore',
	'.distignore',
	'.sh',
] );

function parseArgs( argv ) {
	const out = { _: [] };
	for ( let i = 0; i < argv.length; i++ ) {
		const arg = argv[ i ];
		if ( arg === '--help' || arg === '-h' ) {
			out.help = true;
			continue;
		}
		if ( arg === '--yes' || arg === '-y' ) {
			out.yes = true;
			continue;
		}
		if ( arg.startsWith( '--' ) ) {
			const key = arg.slice( 2 );
			const next = argv[ i + 1 ];
			if ( ! next || next.startsWith( '--' ) ) {
				out[ key ] = true;
			} else {
				out[ key ] = next;
				i++;
			}
			continue;
		}
		out._.push( arg );
	}
	return out;
}

function usage() {
	return `Usage: bin/init [options]

Initialize this template as a real WordPress plugin.

Options:
  --name <string>          Plugin name
  --slug <string>          Plugin slug (lowercase, hyphens)
  --namespace <string>     PHP namespace
  --prefix <string>        Function/constant prefix (lowercase)
  --text-domain <string>   Text domain (defaults to slug)
  --author <string>        Author name
  --owner <string>         GitHub owner or org
  --repo <string>          GitHub repository (defaults to slug)
  --min-php <string>       Minimum PHP version (default 7.4)
  --min-wp <string>        Minimum WordPress version (default 6.5)
  --yes                    Accept defaults for omitted optional fields
  --help                   Show this help
`;
}

function slugify( value ) {
	return String( value )
		.trim()
		.toLowerCase()
		.replace( /[^a-z0-9]+/g, '-' )
		.replace( /^-+|-+$/g, '' );
}

function studly( slug ) {
	return slug
		.split( '-' )
		.filter( Boolean )
		.map( ( part ) => part.charAt( 0 ).toUpperCase() + part.slice( 1 ) )
		.join( '' );
}

function prefixFromSlug( slug ) {
	const compact = slug.replace( /-/g, '' );
	if ( ! compact ) {
		return 'pluginprefix';
	}
	if ( compact.length <= 20 ) {
		return compact;
	}
	const hash = require( 'crypto' )
		.createHash( 'sha1' )
		.update( slug )
		.digest( 'hex' )
		.slice( 0, 6 );
	return compact.slice( 0, 12 ) + hash;
}

function isSlug( value ) {
	return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test( value );
}

function isRepo( value ) {
	return /^[A-Za-z0-9._-]+$/.test( value ) && value !== '.' && value !== '..';
}

function isOwner( value ) {
	return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test( value );
}

function isNamespace( value ) {
	const reserved = new Set( [
		'String',
		'Int',
		'Bool',
		'Array',
		'Object',
		'Mixed',
		'Callable',
		'Iterable',
		'Void',
		'Never',
		'True',
		'False',
		'Null',
		'Self',
		'Parent',
		'Static',
	] );
	return /^[A-Z][A-Za-z0-9_]*$/.test( value ) && ! reserved.has( value );
}

function isPrefix( value ) {
	return (
		/^[a-z][a-z0-9_]*$/.test( value ) &&
		value.length >= 3 &&
		value.length <= 20 &&
		value !== 'wp' &&
		value !== 'wordpress'
	);
}

function isVersion( value ) {
	return /^\d+\.\d+(?:\.\d+)?$/.test( value );
}

function ask( rl, question, fallback ) {
	const suffix = fallback ? ` [${ fallback }]` : '';
	return new Promise( ( resolve ) => {
		rl.question( `${ question }${ suffix }: `, ( answer ) => {
			const trimmed = String( answer || '' ).trim();
			resolve( trimmed || fallback || '' );
		} );
	} );
}

async function collect( flags ) {
	const interactive = Boolean( process.stdin.isTTY ) && ! flags.yes;
	let rl = null;
	if ( interactive ) {
		rl = readline.createInterface( {
			input: process.stdin,
			output: process.stdout,
		} );
	}

	const read = async ( flag, label, fallback ) => {
		if ( flags[ flag ] && flags[ flag ] !== true ) {
			return String( flags[ flag ] ).trim();
		}
		if ( interactive ) {
			return ask( rl, label, fallback );
		}
		return fallback || '';
	};

	const name = await read( 'name', 'Plugin name', '' );
	const slugDefault = slugify( name ) || 'plugin-slug';
	const slugInput = await read( 'slug', 'Plugin slug', slugDefault );
	const slug = interactive ? slugify( slugInput ) : slugInput;
	const namespace = await read(
		'namespace',
		'PHP namespace',
		studly( isSlug( slug ) ? slug : slugDefault )
	);
	const prefix = (
		await read(
			'prefix',
			'Function prefix',
			prefixFromSlug( isSlug( slug ) ? slug : slugDefault )
		)
	).toLowerCase();
	const textDomainInput = await read(
		'text-domain',
		'Text domain',
		isSlug( slug ) ? slug : slugDefault
	);
	const textDomain = interactive ? slugify( textDomainInput ) : textDomainInput;
	const author = await read( 'author', 'Author', '' );
	const owner = await read( 'owner', 'GitHub owner/org', '' );
	const repo = await read(
		'repo',
		'GitHub repository',
		isSlug( slug ) ? slug : slugDefault
	);
	const minPhp = await read( 'min-php', 'Minimum PHP', '7.4' );
	const minWp = await read( 'min-wp', 'Minimum WordPress', '6.5' );

	if ( rl ) {
		rl.close();
	}

	return {
		name,
		slug,
		namespace,
		prefix,
		textDomain,
		author,
		owner,
		repo,
		minPhp,
		minWp,
	};
}

function validate( values ) {
	const errors = [];
	if ( ! values.name ) {
		errors.push( 'Plugin name is required.' );
	}
	if ( ! isSlug( values.slug ) ) {
		errors.push( 'Slug must be lowercase letters, numbers, and hyphens.' );
	}
	if ( ! isNamespace( values.namespace ) ) {
		errors.push( 'Namespace must be a PHP identifier starting with a capital letter.' );
	}
	if ( ! isPrefix( values.prefix ) ) {
		errors.push( 'Prefix must start with a lowercase letter and contain only lowercase letters, numbers, or underscores.' );
	}
	if ( ! isSlug( values.textDomain ) ) {
		errors.push( 'Text domain must look like a slug.' );
	}
	if ( ! values.author ) {
		errors.push( 'Author is required.' );
	}
	if ( ! isOwner( values.owner ) ) {
		errors.push( 'GitHub owner must be a user or organization login.' );
	}
	if ( ! isRepo( values.repo ) ) {
		errors.push( 'Repository must use letters, numbers, dots, underscores, or hyphens.' );
	}
	if ( ! isVersion( values.minPhp ) ) {
		errors.push( 'Minimum PHP must look like 7.4 or 8.1.' );
	}
	if ( ! isVersion( values.minWp ) ) {
		errors.push( 'Minimum WordPress must look like 6.5 or 6.5.0.' );
	}
	return errors;
}

function replacements( values ) {
	const prefixUpper = values.prefix.toUpperCase().replace( /-/g, '_' );
	return [
		[ 'Requires PHP:      7.4', `Requires PHP:      ${ values.minPhp }` ],
		[ 'Requires PHP: 7.4', `Requires PHP: ${ values.minPhp }` ],
		[ '"php": ">=7.4"', `"php": ">=${ values.minPhp }"` ],
		[ '"php": "7.4.33"', `"php": "${ values.minPhp }.0"` ],
		[ 'testVersion" value="7.4-"', `testVersion" value="${ values.minPhp }-"` ],
		[ '"phpVersion": "7.4"', `"phpVersion": "${ values.minPhp }"` ],
		[ "PLUGINPREFIX_MIN_PHP', '7.4'", `PLUGINPREFIX_MIN_PHP', '${ values.minPhp }'` ],
		[ 'Requires at least: 6.5', `Requires at least: ${ values.minWp }` ],
		[ 'minimum_supported_wp_version" value="6.5"', `minimum_supported_wp_version" value="${ values.minWp }"` ],
		[ '"minimum-supported-wp-version": "6.5"', `"minimum-supported-wp-version": "${ values.minWp }"` ],
		[ "PLUGINPREFIX_MIN_WP', '6.5'", `PLUGINPREFIX_MIN_WP', '${ values.minWp }'` ],
		[ 'PLUGINPREFIX', prefixUpper ],
		[ 'pluginprefix', values.prefix ],
		[ 'PluginNamespace', values.namespace ],
		[ 'Sample Plugin', values.name ],
		[ 'Plugin Author', values.author ],
		[ 'github-owner', values.owner ],
		[ 'plugin-slug', values.slug ],
		[ 'plugin_slug', values.slug.replace( /-/g, '_' ) ],
	];
}

function shouldRewrite( filePath ) {
	const base = path.basename( filePath );
	if ( base === 'LICENSE' || base === 'CODEOWNERS' ) {
		return true;
	}
	const ext = path.extname( filePath );
	if ( TEXT_EXT.has( ext ) ) {
		return true;
	}
	if ( ! ext && ( base === 'init' || base === 'protect-branch' ) ) {
		return true;
	}
	return false;
}

function walk( dir, files ) {
	for ( const entry of fs.readdirSync( dir, { withFileTypes: true } ) ) {
		if ( SKIP_DIRS.has( entry.name ) ) {
			continue;
		}
		const full = path.join( dir, entry.name );
		if ( entry.isDirectory() ) {
			walk( full, files );
			continue;
		}
		files.push( full );
	}
}

function applyReplacements( content, pairs ) {
	let next = content;
	for ( const [ from, to ] of pairs ) {
		if ( from === to ) {
			continue;
		}
		next = next.split( from ).join( to );
	}
	return next;
}

function rewriteFiles( pairs ) {
	const files = [];
	walk( ROOT, files );
	for ( const file of files ) {
		if ( ! shouldRewrite( file ) ) {
			continue;
		}
		const original = fs.readFileSync( file, 'utf8' );
		const updated = applyReplacements( original, pairs );
		if ( updated !== original ) {
			fs.writeFileSync( file, updated );
		}
	}
}

function renameMainFile( slug ) {
	const from = path.join( ROOT, 'plugin-slug.php' );
	const to = path.join( ROOT, `${ slug }.php` );
	if ( fs.existsSync( from ) && from !== to ) {
		fs.renameSync( from, to );
	}

	const potFrom = path.join( ROOT, 'languages', 'plugin-slug.pot' );
	const potTo = path.join( ROOT, 'languages', `${ slug }.pot` );
	if ( fs.existsSync( potFrom ) && potFrom !== potTo ) {
		fs.renameSync( potFrom, potTo );
	}
}

function applyTextDomainAndRepo( values ) {
	if ( values.textDomain !== values.slug ) {
		const files = [];
		walk( ROOT, files );
		const replacements = [
			[ `Text Domain:       ${ values.slug }`, `Text Domain:       ${ values.textDomain }` ],
			[ `, '${ values.slug }'`, `, '${ values.textDomain }'` ],
			[ `, "${ values.slug }"`, `, "${ values.textDomain }"` ],
			[ `"textdomain": "${ values.slug }"`, `"textdomain": "${ values.textDomain }"` ],
			[ `"textdomain":"${ values.slug }"`, `"textdomain":"${ values.textDomain }"` ],
			[ `<element value="${ values.slug }"/>`, `<element value="${ values.textDomain }"/>` ],
			[ `X-Domain: ${ values.slug }`, `X-Domain: ${ values.textDomain }` ],
		];
		for ( const file of files ) {
			if ( ! shouldRewrite( file ) ) {
				continue;
			}
			const relative = path.relative( ROOT, file );
			const allowed =
				relative.endsWith( '.php' ) ||
				relative.startsWith( 'blocks' + path.sep ) ||
				relative.startsWith( 'build' + path.sep ) ||
				relative.startsWith( 'languages' + path.sep ) ||
				relative === 'phpcs.xml';
			if ( ! allowed ) {
				continue;
			}
			const original = fs.readFileSync( file, 'utf8' );
			let updated = applyReplacements( original, replacements );
			if ( relative.startsWith( 'blocks' + path.sep ) || relative.startsWith( 'build' + path.sep ) ) {
				const quoted = new RegExp( `(['"])${ values.slug }\\1`, 'g' );
				updated = updated.replace( quoted, `$1${ values.textDomain }$1` );
			}
			if ( updated !== original ) {
				fs.writeFileSync( file, updated );
			}
		}
	}

	const potFrom = path.join( ROOT, 'languages', `${ values.slug }.pot` );
	const potTo = path.join( ROOT, 'languages', `${ values.textDomain }.pot` );
	if ( fs.existsSync( potFrom ) && potFrom !== potTo ) {
		fs.renameSync( potFrom, potTo );
	}

	if ( values.repo !== values.slug ) {
		const files = [];
		walk( ROOT, files );
		const from = `${ values.owner }/${ values.slug }`;
		const to = `${ values.owner }/${ values.repo }`;
		for ( const file of files ) {
			if ( ! shouldRewrite( file ) ) {
				continue;
			}
			const original = fs.readFileSync( file, 'utf8' );
			const updated = original.split( from ).join( to );
			if ( updated !== original ) {
				fs.writeFileSync( file, updated );
			}
		}
	}
}

function stripInitFromManifests() {
	const composerPath = path.join( ROOT, 'composer.json' );
	const composer = JSON.parse( fs.readFileSync( composerPath, 'utf8' ) );
	if ( composer.scripts ) {
		delete composer.scripts[ 'init-plugin' ];
	}
	fs.writeFileSync( composerPath, JSON.stringify( composer, null, 2 ) + '\n' );

	const packagePath = path.join( ROOT, 'package.json' );
	const pkg = JSON.parse( fs.readFileSync( packagePath, 'utf8' ) );
	if ( pkg.scripts ) {
		delete pkg.scripts.init;
	}
	fs.writeFileSync( packagePath, JSON.stringify( pkg, null, 2 ) + '\n' );
}

function writePluginReadme( values ) {
	const { loadFeatures, featureListMarkdown } = require( './lib/feature-docs' );
	const features = featureListMarkdown( loadFeatures( ROOT ) );
	const readme = `# ${ values.name }

WordPress plugin generated from the agent-ready template.

## Features

<!-- docs-features:start -->
${ features }
<!-- docs-features:end -->

## Commands

\`\`\`sh
composer install
npm install
composer check
npm run lint && npm run build
npm run env:start
composer test-integration
npm run test:e2e
npm run docs:sync
npm run docs:build
\`\`\`

See \`AGENTS.md\` for the agent workflow and definition of done.
See \`docs/ARCHITECTURE.md\` for the living map of modules, entry points, and sensitive areas.
See \`docs/features\` for the user-facing feature source of truth.
`;
	fs.writeFileSync( path.join( ROOT, 'README.md' ), readme );
}

function removeInit() {
	for ( const rel of [ 'bin/init', 'bin/init.js' ] ) {
		const full = path.join( ROOT, rel );
		if ( fs.existsSync( full ) ) {
			fs.unlinkSync( full );
		}
	}
}

async function main() {
	const flags = parseArgs( process.argv.slice( 2 ) );
	if ( flags.help ) {
		process.stdout.write( usage() );
		return;
	}

	if ( ! fs.existsSync( path.join( ROOT, 'plugin-slug.php' ) ) ) {
		process.stderr.write( 'This repository is already initialized.\n' );
		process.exit( 1 );
	}

	const values = await collect( flags );
	const errors = validate( values );
	if ( errors.length ) {
		for ( const error of errors ) {
			process.stderr.write( error + '\n' );
		}
		process.stderr.write( '\n' + usage() );
		process.exit( 1 );
	}

	const pairs = replacements( values );
	rewriteFiles( pairs );
	renameMainFile( values.slug );
	applyTextDomainAndRepo( values );
	stripInitFromManifests();
	writePluginReadme( values );
	removeInit();

	process.stdout.write(
		`Initialized ${ values.name } (${ values.slug }) for ${ values.owner }/${ values.repo }.\n`
	);
}

main().catch( ( error ) => {
	process.stderr.write( String( error && error.stack ? error.stack : error ) + '\n' );
	process.exit( 1 );
} );
