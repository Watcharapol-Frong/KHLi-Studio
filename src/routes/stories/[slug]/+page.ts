import { error } from '@sveltejs/kit';
import { STORIES, publishedStories, storyBySlug } from '$lib/data/stories';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => {
  return STORIES.map((s) => ({ slug: s.slug }));
};

export const load: PageLoad = ({ params }) => {
  const story = storyBySlug(params.slug);
  if (!story) {
    error(404, 'Story not found');
  }
  const related = publishedStories()
    .filter((s) => s.slug !== story.slug)
    .slice(0, 2);
  return { story, related };
};
