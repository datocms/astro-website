export { default as DevConfig } from './Component.astro';

/**
 * A prop that you can change on the page. The field sets a custom property
 * on the parent of the tag, thus the change shows at once.
 */
export interface DevControl {
  /** The name of the prop, for example `zoom`. */
  key: string;
  /** The custom property that the field sets, for example `--fragment-zoom`. */
  cssVar: string;
  /** The value of the prop. With no value, the field shows `placeholder`. */
  value: number | undefined;
  /** The value that the component uses when the prop has no value. */
  placeholder?: number;
  /** The default of the prop: "Copy" leaves out a prop with this value. */
  defaultValue?: number;
  /** The unit of the custom property, for example `px`. */
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
}
