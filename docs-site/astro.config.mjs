// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const pages = process.env.GITHUB_PAGES === '1';
const site = process.env.DOCS_SITE || 'https://github-owner.github.io';
const base = pages ? process.env.DOCS_BASE || '/plugin-slug' : '/';

export default defineConfig( {
	site,
	base,
	integrations: [
		starlight( {
			title: 'Sample Plugin',
			description: 'Documentation for Sample Plugin.',
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/github-owner/plugin-slug',
				},
			],
			sidebar: [
				{ label: 'Getting started', slug: 'getting-started' },
				{
					label: 'Features',
					items: [ { autogenerate: { directory: 'features' } } ],
				},
				{ label: 'Configuration', slug: 'configuration' },
				{ label: 'FAQ', slug: 'faq' },
				{ label: 'Changelog', slug: 'changelog' },
				{
					label: 'Contributing / Internals',
					items: [
						{ label: 'Architecture', slug: 'architecture' },
						{ autogenerate: { directory: 'decisions' } },
					],
				},
			],
		} ),
	],
} );
