-- Keep the combining-mark range in sync with todoRepository.search.
ALTER TABLE "Todo" ADD COLUMN "searchName" TEXT GENERATED ALWAYS AS (
    regexp_replace(normalize("name", NFD), U&'[\0300-\036F]', '', 'g')
) STORED NOT NULL;
