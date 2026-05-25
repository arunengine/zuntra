import PinCard from "../cards/PinCard";

const MasonryGrid = ({ pins, lastRef }) => {
  return (
    <div className="masonry-grid">
      {pins.map((pin, i) => (
        <div key={pin._id} ref={i === pins.length - 1 ? lastRef : null}>
          <PinCard pin={pin} />
        </div>
      ))}
    </div>
  );
};

export default MasonryGrid;
