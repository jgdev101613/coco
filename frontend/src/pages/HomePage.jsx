import React from "react";
import { useHomeCatalog } from "../hooks/useHomeCatalog";
import HomeHero from "../components/HomeHero";
import { TrustStrip } from "../components/TrustStrip";
import Catalog from "../components/Catalog";
import toast from "react-hot-toast";

const HomePage = () => {
  const {
    products,
    categories,
    categoryChipsLoading,
    categoryFilter,
    error,
    loadingCategories,
    loadingList,
    setCategory,
  } = useHomeCatalog();

  return (
    <div className="space-y-12">
      <HomeHero categories={categories} loadingCategories={loadingCategories} />
      <TrustStrip />

      {/* CATELOG */}
      <Catalog
        categories={categories}
        categoryChipsLoading={categoryChipsLoading}
        categoryFilter={categoryFilter}
        setCategory={setCategory}
        loadingList={loadingList}
        error={error}
        products={products}
      />
    </div>
  );
};

export default HomePage;
