import timetableBuilder from '../assets/images/timetableBuilder.png';
import jasonsDemo from '../assets/videos/JasonsDemo.mp4';
import columnsDemo from '../assets/videos/columns_demo.mp4';
import columnsPic from '../assets/images/columns.png';
import cineMatch from '../assets/images/pickmechoosemewatchme.png';
import victoriaHub from '../assets/images/victoriahub.jpg';
import theSixList from '../assets/images/thesixlist.png';

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  videoUrl?: string;
}

export const projects: Project[] = [
  {
    slug: 'the-six-list',
    title: 'The Six List',
    summary: 'Your hub for the hottest events happening in Toronto, gathered from multiple sources in one place.',
    description:
      'A Toronto events aggregator that combines Ticketmaster and PredictHQ into one live feed, with debounced search and category and date filters passed straight to both APIs. Each source is normalised into a shared event shape, so the editorial-style UI never needs to know where an event came from.',
    image: theSixList,
    tech: ['React', 'JavaScript', 'CSS', 'Vite', 'REST APIs'],
    githubUrl: 'https://github.com/Victoriaecai/The-Six-List',
    liveUrl: 'https://the-six-list.vercel.app',
  },
  {
    slug: 'timetable-builder',
    title: "Jason's Extravagant Timetable Builder",
    summary: 'Timetable builder for UofT students with workbooks and smart scheduling.',
    description:
      'A flexible timetable builder for UofT students. Work on multiple timetables at once in a "workbook", save and load workbooks, see walk-time estimates between classes, lock courses and auto-generate timetables, and check RateMyProf ratings.',
    image: timetableBuilder,
    tech: ['Java', 'GraphQL', 'Java Swing'],
    githubUrl: 'https://github.com/SeriousGuy888/csc207-team-project',
    videoUrl: jasonsDemo,
  },
  {
    slug: 'victoria-hub',
    title: 'Victoria Hub',
    summary: 'This site: a personal portfolio for projects and artwork.',
    description: 'A personal portfolio website built with React and TypeScript.',
    image: victoriaHub,
    tech: ['React', 'TypeScript', 'CSS', 'Vite'],
    githubUrl: 'https://github.com/Victoriaecai/victoria-hub',
    liveUrl: 'https://victoriaecai.github.io/victoria-hub/',
  },
  {
    slug: 'cinematch',
    title: 'CineMatch',
    summary: 'Recommends movies and shows based on actors, genres and runtime.',
    description:
      "Streaming gives us millions of movies on demand, but with unlimited choice nothing stands out. You don't want to watch Crazy Rich Asians for the 20th time, so you scroll and scroll. CineMatch recommends films and shows based either on an actor you want to watch, or on your desired genre and runtime.",
    image: cineMatch,
    tech: ['Python', 'Tkinter'],
    githubUrl: 'https://github.com/isabellazhong/Cinematch-',
  },
  {
    slug: 'columns',
    title: 'Columns',
    summary: 'The classic Columns puzzle game, rebuilt in MIPS Assembly.',
    description: 'A remake of the Columns puzzle game written in MIPS Assembly.',
    image: columnsPic,
    tech: ['MIPS Assembly'],
    githubUrl: 'https://github.com/Victoriaecai/Columns-Game',
    videoUrl: columnsDemo,
  },
];
