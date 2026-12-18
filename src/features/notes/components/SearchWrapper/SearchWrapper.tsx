import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "@/shared/hooks";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

// components
import { InputControl } from "@/shared/components/molecules/InputControl";

// providers
import { useSearch } from "@/features/notes/providers/SearchProvider";

import "./styles.css";

function SearchWrapper() {
  const { t } = useTranslation();
  const { searchValue, setSearchValue } = useSearch();

  const [toSearch, setToSearch] = useState("");
  const debounced = useDebounce(toSearch, 500);

  useEffect(() => {
    setSearchValue(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // The query was cleared elsewhere (the "no results" button)
  useEffect(() => {
    if (searchValue === "") setToSearch("");
  }, [searchValue]);

  return (
    <section role="search">
      <InputControl
        leftComponent={
          <FontAwesomeIcon className="search-wrapper-icon" icon={faSearch} />
        }
        type="search"
        placeholder={t("_pages:home.searchPlaceholder")}
        aria-label={t("_pages:home.searchPlaceholder")}
        value={toSearch}
        onChange={(e) => setToSearch(e.target.value)}
      />
    </section>
  );
}

export default SearchWrapper;
