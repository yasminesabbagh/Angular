export interface Suggestion {
	id: number;
	title: string;
	description: string;
	category: string;
	date: Date;
	status: string; // e.g. 'acceptee' | 'refusee' | 'en_attente'
	nbLikes?: number;
	isFavorite?: boolean;
}
