import { useHomeCatalog } from "../hooks/useHomeCatalog";
import Catalog from "../components/Catalog";

const ProductsPage = () => {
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
      {/* CATELOG */}
      <Catalog
        title={"Products"}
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

export default ProductsPage;
