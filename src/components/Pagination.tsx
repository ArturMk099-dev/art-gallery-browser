interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export default function Pagination(props: PaginationProps) {
  return (
    <>
      <p>Page: {props.page}</p>
      <button
        type="button"
        onClick={() => props.onPageChange(props.page - 1)}
        disabled={props.page <= 1}
      >
        Previous Page
      </button>
      <button
        type="button"
        onClick={() => props.onPageChange(props.page + 1)}
        disabled={props.page >= props.totalPages}
      >
        Next Page
      </button>
    </>
  );
}
