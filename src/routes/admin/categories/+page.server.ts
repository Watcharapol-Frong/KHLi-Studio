import { redirect } from '@sveltejs/kit';

// Categories were renamed to Topics (หมวด).
export const load = () => redirect(308, '/admin/topics');
