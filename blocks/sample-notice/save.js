/**
 * WordPress dependencies
 */
import { useBlockProps, RichText } from '@wordpress/block-editor';

/**
 * Saves the sample notice markup.
 *
 * @param {Object} props            Block props.
 * @param {Object} props.attributes Block attributes.
 * @return {Object} Saved element.
 */
export default function save( { attributes } ) {
	const blockProps = useBlockProps.save( {
		className: 'pluginprefix-sample-notice',
	} );

	return (
		<div { ...blockProps }>
			<RichText.Content tagName="p" value={ attributes.message } />
		</div>
	);
}
