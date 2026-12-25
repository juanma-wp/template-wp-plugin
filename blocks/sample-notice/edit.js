/**
 * WordPress dependencies
 */
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

/**
 * Editor UI for the sample notice block.
 *
 * @param {Object} props               Block props.
 * @param {Object} props.attributes    Block attributes.
 * @param {Object} props.setAttributes Attribute setter.
 * @return {Object} Element to render.
 */
export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( {
		className: 'pluginprefix-sample-notice',
	} );

	return (
		<div { ...blockProps }>
			<RichText
				tagName="p"
				value={ attributes.message }
				allowedFormats={ [] }
				placeholder={ __(
					'Write a short notice…',
					'plugin-textdomain'
				) }
				onChange={ ( message ) => setAttributes( { message } ) }
			/>
		</div>
	);
}
