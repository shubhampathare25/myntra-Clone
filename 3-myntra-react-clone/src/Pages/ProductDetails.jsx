import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { bagActions } from "../store/bagSlice";
import { wishlistActions } from "../store/wishlistSlice";
import { GrAddCircle } from "react-icons/gr";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const items = useSelector((store) => store.items || []);
  const product = items.find((item) => String(item.id) === String(id));

  const isAccessoryOrGift = product
    ? String(product.id) === "006" ||
      String(product.id) === "012" ||
      product.category?.toLowerCase().includes("accessor") ||
      product.subcategory?.toLowerCase().includes("accessor") ||
      product.item_name?.toLowerCase().includes("accessory") ||
      product.item_name?.toLowerCase().includes("gift") ||
      product.item_name?.toLowerCase().includes("belt") ||
      product.item_name?.toLowerCase().includes("wallet") ||
      product.item_name?.toLowerCase().includes("bag") ||
      product.item_name?.toLowerCase().includes("handbag") ||
      product.item_name?.toLowerCase().includes("purse") ||
      product.item_name?.toLowerCase().includes("tote")
    : false;

const availableSizes = product
  ? Array.isArray(product.sizes)
    ? product.sizes
    : !isAccessoryOrGift
      ? ["7", "8", "9", "10"]
      : []
  : [];

  const availableColors = product
    ? Array.isArray(product.colors)
      ? product.colors
      : !isAccessoryOrGift
        ? ["Black", "Grey"]
        : []
    : [];

  const showSize = availableSizes.length > 0;
  const showColor = availableColors.length > 0;

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const bagItems = useSelector((store) => store.bag);
  const elementFoundInBag = product ? bagItems.indexOf(product.id) >= 0 : false;

  const wishlistItems = useSelector((store) => store.wishlist);
  const isWishlisted = product ? wishlistItems.indexOf(product.id) >= 0 : false;

  useEffect(() => {
    if (product) {
      let viewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
      viewed = viewed.filter((item) => String(item.id) !== String(product.id));
      viewed.unshift(product);
      if (viewed.length > 5) viewed.pop();
      localStorage.setItem("recentlyViewed", JSON.stringify(viewed));
      setRecentlyViewed(viewed);
    }
  }, [product]);

  useEffect(() => {
    setSelectedSize("");
    setSelectedColor(availableColors[0] || "");
    setQuantity(1);
  }, [id, product?.id]);

  if (!product) {
    return <h2 className="product_not_found">Product not found!</h2>;
  }

 const relatedProducts = items
  .filter(
    (item) =>
      String(item.category).toLowerCase() ===
        String(product.category).toLowerCase() &&
      String(item.id) !== String(product.id),
  )
  .slice(0, 4);

  const handlePlanOutfitClick = () => {
    navigate("/login");
  };

  return (
    <div className="product_details_container">
      <div className="product_top_section">
        {/* Left: Images */}
        <div className="product_image_wrapper">
          <div>
            <img
              src={
                product.image.startsWith("http")
                  ? product.image
                  : `/${product.image}`
              }
              alt="thumb"
              className="thumbnail_img"
            />
          </div>
          <div className="main_img_container">
            <img
              src={
                product.image.startsWith("http")
                  ? product.image
                  : `/${product.image}`
              }
              alt={product.item_name}
              className="main_product_img"
            />
          </div>
        </div>

        {/* Right: Info */}
        <div className="product_info_section">
          <h2 className="product_brand_label">{product.company}</h2>
          <p className="product_item_name_text">{product.item_name}</p>

          <div className="product_rating_row">
            <span className="product_rating_badge">
              {product.rating.stars} ⭐
            </span>
            <span className="product_rating_count">
              | {product.rating.count} ratings
            </span>
          </div>

          <div className="product_price_row">
            <span className="product_current_price_text">
              ₹{Number(product.current_price).toLocaleString("en-IN")}
            </span>
            <span className="product_original_price_text">
              ₹{Number(product.original_price).toLocaleString("en-IN")}
            </span>
            <span className="product_discount_text">
              ({product.discount_percentage}% OFF)
            </span>
          </div>

          <div className="product_stock_row">
            <span
              className={`product_stock_text ${
                showSize && !selectedSize ? "select_prompt" : ""
              }`}
            >
              {!showSize
                ? product.inStock === false
                  ? "Out of stock"
                  : "In stock"
                : selectedSize
                  ? "In stock"
                  : "Select options to see availability"}
            </span>
          </div>

          {product.description && (
            <p className="product_description_text">{product.description}</p>
          )}

          {/* Size Selector */}
          {showSize && (
            <div className="product_selector_block">
              <div className="selector_header">
                <span className="selector_title">Select size</span>
                {!selectedSize && (
                  <span className="selector_required">Required</span>
                )}
              </div>
              <div className="selector_options_row">
                {availableSizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`size_btn ${selectedSize === size ? "active" : ""}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selector */}
          {showColor && (
            <div className="product_selector_block">
              <div className="selector_header">
                <span className="selector_title">
                  Select color:{" "}
                  <span className="selected_color_span">{selectedColor}</span>
                </span>
                {!selectedColor && (
                  <span className="selector_required">Required</span>
                )}
              </div>
              <div className="selector_options_row">
                {availableColors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`color_btn ${
                      selectedColor === color ? "active" : ""
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Available */}
          <div className="quantity_section_wrapper">
            <div className="quantity_header_row">
              <span className="quantity_label_text">Quantity:</span>
              <span className="available_count_text">21 available</span>
            </div>
            <div className="quantity_box_control">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="qty_btn"
              >
                -
              </button>
              <span className="qty_number_display">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(21, quantity + 1))}
                className="qty_btn"
              >
                +
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="product_action_buttons_row">
            <button
              type="button"
              className="add_to_cart_btn"
              onClick={() => dispatch(bagActions.addToBag(product.id))}
            >
              {elementFoundInBag ? "REMOVE FROM BAG" : "ADD TO CART"}
            </button>
            <button
              type="button"
              className="wishlist_btn"
              onClick={() =>
                isWishlisted
                  ? dispatch(wishlistActions.removeFromWishlist(product.id))
                  : dispatch(wishlistActions.addToWishlist(product.id))
              }
            >
              {isWishlisted ? (
                <AiFillHeart className="wishlist_icon_active" />
              ) : (
                <AiOutlineHeart />
              )}
              {isWishlisted ? "WISHLISTED" : "ADD TO WISHLIST"}
            </button>
          </div>

          {/* Plan Outfits Button */}
          <div className="plan_outfit_row">
            <button
              type="button"
              className="plan_outfit_btn"
              onClick={handlePlanOutfitClick}
            >
              Plan outfits with this product
            </button>
          </div>

          {/* Product Information Box */}
          <div className="product_info_box_card">
            <p className="product_info_title">Product information</p>
            <p className="product_info_item">
              <span className="info_label_dark">Category:</span>{" "}
              {product.category}
            </p>
            <p className="product_info_item">
              <span className="info_label_dark">Return policy:</span> 14 day
              returns
            </p>
            <p className="product_info_item">
              <span className="info_label_dark">Indicative delivery:</span>{" "}
              Estimated delivery in 2–4 days after order placement. This is an
              estimate, not a guaranteed date; your order estimate is set when
              you place it.
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews_section_wrapper">
        <div>
          <span className="section_tag_title">VERIFIED CUSTOMER FEEDBACK</span>
          <h3 className="section_main_heading">Reviews (0)</h3>
          <p className="no_reviews_text">No reviews yet.</p>
        </div>
        <Link to="/login" className="review_login_prompt">
          Log in to review after purchase
        </Link>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="related_products_section">
          <span className="section_tag_title">YOU MAY ALSO LIKE</span>
          <h4 className="section_main_heading">Related products</h4>
          <div className="scrollable_cards_container">
            {relatedProducts.map((item) => {
              const isItemWishlisted = wishlistItems.includes(item.id);
              return (
                <div key={item.id} className="card_container">
                  <div className="card_img_wrapper">
                    <div
                      className="card_wishlist_icon"
                      onClick={() =>
                        isItemWishlisted
                          ? dispatch(
                              wishlistActions.removeFromWishlist(item.id),
                            )
                          : dispatch(wishlistActions.addToWishlist(item.id))
                      }
                    >
                      {isItemWishlisted ? (
                        <AiFillHeart className="card_heart_filled" />
                      ) : (
                        <AiOutlineHeart className="card_heart_outline" />
                      )}
                    </div>
                    <Link to={`/product/${item.id}`}>
                      <img
                        src={
                          item.image.startsWith("http")
                            ? item.image
                            : `/${item.image}`
                        }
                        alt={item.item_name}
                        className="card_img"
                      />
                    </Link>
                  </div>

                  {item.rating && (
                    <div className="card_rating_row">
                      <span className="card_rating_stars">
                        {item.rating.stars}
                      </span>
                      <span className="card_rating_star_icon">⭐</span>
                      <span className="card_rating_count_text">
                        | {item.rating.count}
                      </span>
                    </div>
                  )}

                  <Link
                    to={`/product/${item.id}`}
                    className="card_link_wrapper"
                  >
                    <p className="card_company_title">{item.company}</p>
                    <p className="card_item_subtitle">{item.item_name}</p>

                    <div className="card_price_section">
                      <span className="card_current_price">
                        ₹{Number(item.current_price).toLocaleString("en-IN")}
                      </span>
                      {item.original_price && (
                        <span className="card_original_price">
                          ₹{Number(item.original_price).toLocaleString("en-IN")}
                        </span>
                      )}
                      {item.discount_percentage && (
                        <span className="card_discount">
                          ({item.discount_percentage}% OFF)
                        </span>
                      )}
                    </div>
                  </Link>

                  <button
                    type="button"
                    className="card_btn"
                    onClick={() => dispatch(bagActions.addToBag(item.id))}
                  >
                    <GrAddCircle className="card_btn_icon" /> Add to Bag
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recently Viewed Section */}
      {recentlyViewed.length > 0 && (
        <div className="recently_viewed_section">
          <span className="section_tag_title">Continue Exploring</span>
          <h4 className="section_main_heading">Recently viewed</h4>
          <div className="scrollable_cards_container">
            {recentlyViewed.slice(0, 4).map((item) => {
              const isItemWishlisted = wishlistItems.includes(item.id);
              return (
                <div key={item.id} className="card_container">
                  <div className="card_img_wrapper">
                    <div
                      className="card_wishlist_icon"
                      onClick={() =>
                        isItemWishlisted
                          ? dispatch(
                              wishlistActions.removeFromWishlist(item.id),
                            )
                          : dispatch(wishlistActions.addToWishlist(item.id))
                      }
                    >
                      {isItemWishlisted ? (
                        <AiFillHeart className="card_heart_filled" />
                      ) : (
                        <AiOutlineHeart className="card_heart_outline" />
                      )}
                    </div>
                    <Link to={`/product/${item.id}`}>
                      <img
                        src={
                          item.image.startsWith("http")
                            ? item.image
                            : `/${item.image}`
                        }
                        alt={item.item_name}
                        className="card_img"
                      />
                    </Link>
                  </div>

                  {item.rating && (
                    <div className="card_rating_row">
                      <span className="card_rating_stars">
                        {item.rating.stars}
                      </span>
                      <span className="card_rating_star_icon">⭐</span>
                      <span className="card_rating_count_text">
                        | {item.rating.count}
                      </span>
                    </div>
                  )}

                  <Link
                    to={`/product/${item.id}`}
                    className="card_link_wrapper"
                  >
                    <p className="card_company_title">{item.company}</p>
                    <p className="card_item_subtitle">{item.item_name}</p>

                    <div className="card_price_section">
                      <span className="card_current_price">
                        ₹{Number(item.current_price).toLocaleString("en-IN")}
                      </span>
                      {item.original_price && (
                        <span className="card_original_price">
                          ₹{Number(item.original_price).toLocaleString("en-IN")}
                        </span>
                      )}
                      {item.discount_percentage && (
                        <span className="card_discount">
                          ({item.discount_percentage}% OFF)
                        </span>
                      )}
                    </div>
                  </Link>

                  <button
                    type="button"
                    className="card_btn"
                    onClick={() => dispatch(bagActions.addToBag(item.id))}
                  >
                    <GrAddCircle className="card_btn_icon" /> Add to Bag
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;