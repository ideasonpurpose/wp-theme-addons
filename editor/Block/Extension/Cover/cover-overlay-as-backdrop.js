// @ts-check

import "./cover-overlay-as-backdrop.css";
import { InspectorControls } from "@wordpress/block-editor";
import { getBlockType } from "@wordpress/blocks";
import {
  ToggleControl,
  __experimentalToolsPanelItem as ToolsPanelItem,
} from "@wordpress/components";
import { createHigherOrderComponent } from "@wordpress/compose";
import { addFilter } from "@wordpress/hooks";
import { __ } from "@wordpress/i18n";

const ATTRIBUTE = "overlayAsBackdrop";
const CLASS_NAME = "iop-overlay-as-backdrop";
const FILTER_NAMESPACE = "ideasonpurpose/cover-overlay-as-backdrop";

/**
 * @param {any} settings
 * @param {string} name
 */
function addAttribute(settings, name) {
  if (name !== "core/cover") return settings;
  return {
    ...settings,
    attributes: {
      ...settings.attributes,
      [ATTRIBUTE]: { type: "boolean", default: false },
    },
  };
}

function patchRegisteredCover() {
  const cover = getBlockType("core/cover");
  if (cover && !cover.attributes[ATTRIBUTE]) {
    cover.attributes[ATTRIBUTE] = { type: "boolean", default: false };
  }
}

const withOverlayAsBackdropControl = createHigherOrderComponent(
  (/** @type {any} */ BlockEdit) => {
    return (/** @type {any} */ props) => {
      if (props.name !== "core/cover") {
        return <BlockEdit {...props} />;
      }

      const { attributes, clientId, setAttributes } = props;
      const isBackdrop = !!attributes[ATTRIBUTE];

      return (
        <>
          <BlockEdit {...props} />
          <InspectorControls group="color">
            <ToolsPanelItem
              panelId={clientId}
              label={__("Overlay as backdrop")}
              isShownByDefault
              hasValue={() => !!attributes[ATTRIBUTE]}
              onDeselect={() => setAttributes({ [ATTRIBUTE]: undefined })}
              resetAllFilter={() => ({ [ATTRIBUTE]: undefined })}
            >
              <ToggleControl
                label={__("Overlay as backdrop")}
                help={__(
                  "Apply the overlay as a backdrop for the block content.",
                )}
                checked={isBackdrop}
                onChange={(/** @type {boolean} */ value) =>
                  setAttributes({ [ATTRIBUTE]: value })
                }
                __nextHasNoMarginBottom
              />
            </ToolsPanelItem>
          </InspectorControls>
        </>
      );
    };
  },
  "withOverlayAsBackdropControl",
);

const withOverlayAsBackdropClass = createHigherOrderComponent(
  (/** @type {any} */ BlockListBlock) => {
    return (/** @type {any} */ props) => {
      if (props.name !== "core/cover" || !props.attributes[ATTRIBUTE]) {
        return <BlockListBlock {...props} />;
      }

      const className = [props.className, CLASS_NAME].filter(Boolean).join(" ");

      return <BlockListBlock {...props} className={className} />;
    };
  },
  "withOverlayAsBackdropClass",
);

/**
 * @param {any} extraProps
 * @param {any} blockType
 * @param {any} attributes
 */
function addClassToSavedMarkup(extraProps, blockType, attributes) {
  if (blockType.name !== "core/cover" || !attributes[ATTRIBUTE]) {
    return extraProps;
  }

  extraProps.className = [extraProps.className, CLASS_NAME]
    .filter(Boolean)
    .join(" ");

  return extraProps;
}

let started = false;

/**
 * Adds an "Overlay as backdrop" toggle to core/cover's Overlay controls.
 * Saves the `overlayAsBackdrop` attribute and the `iop-overlay-as-backdrop` class.
 */
export function initCoverOverlayAsBackdrop() {
  if (started) return;
  started = true;

  addFilter(
    "blocks.registerBlockType",
    `${FILTER_NAMESPACE}/attributes`,
    addAttribute,
  );
  patchRegisteredCover();

  addFilter(
    "editor.BlockEdit",
    `${FILTER_NAMESPACE}/control`,
    withOverlayAsBackdropControl,
  );
  addFilter(
    "editor.BlockListBlock",
    `${FILTER_NAMESPACE}/class`,
    withOverlayAsBackdropClass,
  );
  addFilter(
    "blocks.getSaveContent.extraProps",
    `${FILTER_NAMESPACE}/saved-class`,
    addClassToSavedMarkup,
  );
}
