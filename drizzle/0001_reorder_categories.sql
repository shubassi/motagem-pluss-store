-- Homepage order requested by the owner: tracksuits, jackets, tops, shoes, pants.
UPDATE "categories" SET "sort_order" = 0 WHERE "slug" = 'tracksuits';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 1 WHERE "slug" = 'jackets';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 2 WHERE "slug" = 'tops';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 3 WHERE "slug" = 'shoes';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 4 WHERE "slug" = 'pants';
