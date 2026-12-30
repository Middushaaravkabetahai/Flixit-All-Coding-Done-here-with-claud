import type { ImageSourcePropType } from 'react-native';
import type { Style } from '../lib/flixnder';

/**
 * What Flixnder deals. These are kinds of clothes, drawn by us, not products:
 * no store and no price, so nothing here can go out of date or be wrong. The ids
 * are saved with each swipe, so don't reuse one for something else.
 */
export const STYLES: (Style & { background: string; image: ImageSourcePropType })[] = [
  { id: 'graphic-tee', title: 'Cream graphic tee', category: 'Top', color: 'White', background: '#ffb5d2', image: require('../../assets/flixnder/graphic-tee.png') },
  { id: 'white-tee', title: 'Plain white tee', category: 'Top', color: 'White', background: '#9fd4ff', image: require('../../assets/flixnder/white-tee.png') },
  { id: 'black-tee', title: 'Plain black tee', category: 'Top', color: 'Black', background: '#ffd84a', image: require('../../assets/flixnder/black-tee.png') },
  { id: 'rust-sweater', title: 'Rust striped sweater', category: 'Top', color: 'Red', background: '#bfe0ff', image: require('../../assets/flixnder/rust-sweater.png') },
  { id: 'grey-knit', title: 'Grey striped sweater', category: 'Top', color: 'Grey', background: '#ffb199', image: require('../../assets/flixnder/grey-knit.png') },
  { id: 'green-sweater', title: 'Green striped sweater', category: 'Top', color: 'Green', background: '#ffd9ec', image: require('../../assets/flixnder/green-sweater.png') },
  { id: 'pink-sweater', title: 'Pink striped sweater', category: 'Top', color: 'Pink', background: '#c9b2ff', image: require('../../assets/flixnder/pink-sweater.png') },
  { id: 'black-jeans', title: 'Black jeans', category: 'Bottom', color: 'Black', background: '#a8e0c0', image: require('../../assets/flixnder/black-jeans.png') },
  { id: 'blue-jeans', title: 'Light blue jeans', category: 'Bottom', color: 'Blue', background: '#ffe08a', image: require('../../assets/flixnder/blue-jeans.png') },
  { id: 'dark-jeans', title: 'Dark blue jeans', category: 'Bottom', color: 'Blue', background: '#ffc2a8', image: require('../../assets/flixnder/dark-jeans.png') },
  { id: 'khakis', title: 'Khaki chinos', category: 'Bottom', color: 'Brown', background: '#9fd4ff', image: require('../../assets/flixnder/khakis.png') },
  { id: 'olive-chinos', title: 'Olive green pants', category: 'Bottom', color: 'Green', background: '#ffd9ec', image: require('../../assets/flixnder/olive-chinos.png') },
  { id: 'cream-pants', title: 'Cream pants', category: 'Bottom', color: 'White', background: '#a8c4ff', image: require('../../assets/flixnder/cream-pants.png') },
  { id: 'denim-jacket', title: 'Blue denim jacket', category: 'Outerwear', color: 'Blue', background: '#ffd84a', image: require('../../assets/flixnder/denim-jacket.png') },
  { id: 'black-denim', title: 'Black denim jacket', category: 'Outerwear', color: 'Black', background: '#ff9e8a', image: require('../../assets/flixnder/black-denim.png') },
  { id: 'white-denim', title: 'White denim jacket', category: 'Outerwear', color: 'White', background: '#a8e0c0', image: require('../../assets/flixnder/white-denim.png') },
  { id: 'olive-overshirt', title: 'Olive overshirt', category: 'Outerwear', color: 'Green', background: '#ffb5d2', image: require('../../assets/flixnder/olive-overshirt.png') },
  { id: 'brown-overshirt', title: 'Brown overshirt', category: 'Outerwear', color: 'Brown', background: '#bfe0ff', image: require('../../assets/flixnder/brown-overshirt.png') },
  { id: 'red-overshirt', title: 'Red overshirt', category: 'Outerwear', color: 'Red', background: '#ffe3a6', image: require('../../assets/flixnder/red-overshirt.png') },
  { id: 'white-sneakers', title: 'White sneakers', category: 'Shoes', color: 'White', background: '#a8c4ff', image: require('../../assets/flixnder/white-sneakers.png') },
  { id: 'black-sneakers', title: 'Black sneakers', category: 'Shoes', color: 'Black', background: '#ffd9a8', image: require('../../assets/flixnder/black-sneakers.png') },
  { id: 'black-boots', title: 'Black boots', category: 'Shoes', color: 'Black', background: '#ffb5d2', image: require('../../assets/flixnder/black-boots.png') },
  { id: 'tan-boots', title: 'Tan boots', category: 'Shoes', color: 'Brown', background: '#a8e0c0', image: require('../../assets/flixnder/tan-boots.png') },
  { id: 'brown-belt', title: 'Brown leather belt', category: 'Accessory', color: 'Brown', background: '#c9b2ff', image: require('../../assets/flixnder/brown-belt.png') },
  { id: 'black-belt', title: 'Black leather belt', category: 'Accessory', color: 'Black', background: '#ffd84a', image: require('../../assets/flixnder/black-belt.png') },
];
