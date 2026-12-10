-- Run this only when the original technical tables (TEXT/VARCHAR technology columns)
-- were already created. New databases should use create_tables.txt instead.

DO $$
BEGIN
    CREATE TYPE technicaltechnology AS ENUM ('JAVA', 'PYTHON', 'SQL', 'LINUX', 'FULL_STACK');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

ALTER TABLE technical_assessment_details
    RENAME COLUMN selected_technologies TO selected_technology;

ALTER TABLE technical_questions
    ALTER COLUMN technology TYPE technicaltechnology
    USING (
        CASE UPPER(TRIM(technology))
            WHEN 'FULL STACK' THEN 'FULL_STACK'
            ELSE UPPER(TRIM(technology))
        END
    )::technicaltechnology;

ALTER TABLE technical_assessment_details
    ALTER COLUMN selected_technology TYPE technicaltechnology
    USING (
        CASE UPPER(TRIM(selected_technology))
            WHEN 'FULL STACK' THEN 'FULL_STACK'
            ELSE UPPER(TRIM(selected_technology))
        END
    )::technicaltechnology;

ALTER TABLE technical_assessment_details
    ALTER COLUMN selected_technology SET NOT NULL;
