import jellyfish from '../assets/images/jellyfish.jpg';
import fan from '../assets/images/fan.jpg';
import duck from '../assets/videos/duck.mp4';
import cherryBlossom from '../assets/images/cherryblossoms.png';
import bunnySandwich from '../assets/images/bunnysandwich.png';
import fish from '../assets/images/fish.png';
import bunnyStaircase from '../assets/images/bunnystaircase.jpg';
import yue from '../assets/videos/yue.gif';

export interface ArtPiece {
  title: string;
  description: string;
  src: string;
  kind: 'image' | 'video';
  instagramUrl: string;
}

export const artPieces: ArtPiece[] = [
  {
    title: 'To The Moon',
    description: 'A dreamcore-esque theme.',
    src: bunnyStaircase,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/DeR5btcRjNr/',
  },
  {
    title: 'Yue',
    description: 'Yue from Avatar: The Last Airbender, the show that inspired this site.',
    src: yue,
    kind: 'image', // animated GIF plays like an image
    instagramUrl: 'https://www.instagram.com/p/C3sNX71LSpY/',
  },
  {
    title: 'Floral Jellyfish',
    description: 'A jellyfish made of flowers.',
    src: jellyfish,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/Ct34HCSuWyt/',
  },
  {
    title: 'Japanese Fan',
    description: 'A whimsical fan illustration that comes alive.',
    src: fan,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/CvkAIGmu-M4/',
  },
  {
    title: 'Duck Animation',
    description: "A duck wanted to go skating, but it's a bit slippery!",
    src: duck,
    kind: 'video',
    instagramUrl: 'https://www.instagram.com/p/C2SKzUDOR5t/',
  },
  {
    title: 'Cherry Blossom Mason Jar',
    description: 'Cherry blossoms blooming at night in a mason jar.',
    src: cherryBlossom,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/Clv8a13uO5z/',
  },
  {
    title: 'Bunny Fruit Sandwich',
    description: 'A fruit sandwich… with bunnies!',
    src: bunnySandwich,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/CsvyE6sOEDs/',
  },
  {
    title: 'Cherry Blossom Koi',
    description: 'A koi fish embellished with cherry blossoms.',
    src: fish,
    kind: 'image',
    instagramUrl: 'https://www.instagram.com/p/Cut68MEOMP5/',
  },
];
