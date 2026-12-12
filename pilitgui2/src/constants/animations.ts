export interface AnimationOption {
  label: string
  /** Command sent to the node */
  value: string
  description: string
}

export const pixelAnimations: AnimationOption[] = [
  {
    label: 'Solid color',
    value: 'solid_color',
    description: 'Turn all LEDs to a single color',
  },
  {
    label: 'Center-outwards',
    value: 'center_out',
    description:
      'LEDs light up, one-by-one, from the center towards the end till the whole strip is on',
  },
  {
    label: 'Edges-inward',
    value: 'edges_in',
    description:
      'LEDs light up, one-by-one, from two ends towards the center till the whole strip is on',
  },
  {
    label: 'Slinky',
    value: 'slinky',
    description:
      'LEDs light up, one-by-one, starting from end closest to the microcontroller towards the other end till the whole strip is on',
  },
  {
    label: 'Slinky backwards',
    value: 'slinky_backwards',
    description:
      'LEDs light up, one-by-one, starting from end furthest from the microcontroller towards the other end till the whole strip is on',
  },
  {
    label: 'Bounce',
    value: 'bounce',
    description:
      '3 LEDs light up, then move as a group to the other end with the rest of the LEDs all off. Once they reach the far end, they move back towards the beginning.',
  },
  {
    label: 'Bounce backwards',
    value: 'bounce_backwards',
    description: 'Same as bounce, starting from opposite end.',
  },
  {
    label: 'Circle',
    value: 'circle',
    description:
      '3 LEDs light up, then move as a group to the other end with the rest of the LEDs all off. Once they reach the far end, they start over from the original end.',
  },
  {
    label: 'Circle backwards',
    value: 'circle_backwards',
    description: 'Same as circle, starting from the opposite end.',
  },
  {
    label: 'Flash',
    value: 'flash',
    description:
      'Whole strip lights up at full brightness, then fades to black.',
  },
  {
    label: 'Rainbow',
    value: 'rainbow',
    description:
      'A moving, blended (continuous) rainbow pattern fills the entire strip.',
  },
  {
    label: 'Rainbow stripes',
    value: 'rainbow_stripes',
    description:
      'Like rainbow, but with discrete stripes of rainbow colors separated by black.',
  },
  {
    label: 'Ocean',
    value: 'ocean',
    description:
      'A moving, blended (continuous) pattern of blues, greens, and white fills the entire strip.',
  },
  {
    label: 'Stripes on black',
    value: 'stripes',
    description:
      'Multiple discrete stripes of a single color travel down the strip with black between.',
  },
  {
    label: 'Stripes on white',
    value: 'stripes_white',
    description:
      'Multiple discrete stripes of a single color travel down the strip with white between.',
  },
]

export const spheroAnimations: AnimationOption[] = [
  {
    label: 'Spin 1 spoke',
    value: 'spin_1',
    description: 'Light up one spoke in sequence',
  },
  {
    label: 'Spin 1 spoke backwards',
    value: 'spin_1_backwards',
    description: 'Like spin 1, but backwards',
  },
  {
    label: 'Spin 2 spoke',
    value: 'spin_2',
    description: 'Light up two opposite in sequence',
  },
  {
    label: 'Spin 2 spoke backwards',
    value: 'spin_2_backwards',
    description: 'Like spin 2, but backwards',
  },
  {
    label: 'Hemisphere spin',
    value: 'hemi_spin',
    description: 'Lights half the sphere (3 spokes) in sequence',
  },
  {
    label: 'Hemisphere spin backwards',
    value: 'hemi_spin_backwards',
    description: 'Like hemi spin, but backwards',
  },
  ...pixelAnimations,
]

export const multiRelayAnimations: AnimationOption[] = [
  {
    label: 'All on',
    value: 'on',
    description: 'All relays on',
  },
  {
    label: 'All off',
    value: 'off',
    description: 'All relays off',
  },
  {
    label: 'March - single',
    value: 'march_single',
    description: "March a single 'on' relay around the set",
  },
  {
    label: 'March - single (inverted)',
    value: 'march_single_inverted',
    description: "March a single 'off' relay around the set",
  },
  {
    label: 'March - two opposite',
    value: 'march_two_opposite',
    description: "March two 'on' relays on opposite sides around the set",
  },
  {
    label: 'March - two opposite (inverted)',
    value: 'march_two_opposite_inverted',
    description: "March two 'off' relays on opposite sides around the set",
  },
  {
    label: 'March - four',
    value: 'march_four',
    description: "March four 'on' relays around the set",
  },
  {
    label: 'March - four (inverted)',
    value: 'march_four_inverted',
    description: "March four 'off' relays around the set",
  },
  {
    label: 'Every other relay on',
    value: 'alternate',
    description: 'Alternate on/off relays',
  },
]

export const onOffAnimations: AnimationOption[] = [
  { label: 'On', value: 'on', description: 'Turn the decoration on' },
  { label: 'Off', value: 'off', description: 'Turn the decoration off' },
  {
    label: 'Toggle',
    value: 'toggle',
    description: 'If on, turn off the decoration and vice-versa',
  },
]

export const shellyAnimations: AnimationOption[] = [
  { label: 'On', value: 'on', description: 'Turn the decoration on' },
  { label: 'Off', value: 'off', description: 'Turn the decoration off' },
]

export const movinMaxAnimations: AnimationOption[] = [
  { label: 'On', value: 'on', description: 'Animate Max' },
  { label: 'Off', value: 'off', description: 'Turn Max off' },
  { label: 'Debug', value: 'debug', description: 'Debug mode: all relays on' },
]
