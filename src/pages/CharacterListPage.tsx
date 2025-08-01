import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";

type Character = {
  id: number;
  name: string;
  status: string;
  species: string;
};

type ApiResponse = {
  info: {
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
};

async function fetchCharacters(page: number): Promise<ApiResponse> {
  const response = await fetch(
    `https://rickandmortyapi.com/api/character?page=${page}`
  );
  if (!response.ok) {
    throw new Error("Failed to fetch characters");
  }
  return response.json();
}

export default function CharacterListPage() {
  const navigate = useNavigate();
  const [pageIndex, setPageIndex] = useState(1);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["characters", pageIndex],
    queryFn: () => fetchCharacters(pageIndex),
    staleTime: Infinity,
  });

  const columns = useMemo<ColumnDef<Character>[]>(
    () => [
      {
        header: "Name",
        accessorKey: "name",
        cell: (info) => (
          <span
            onClick={() =>
              navigate({
                to: "/character/$id",
                params: { id: info.row.original.id.toString() },
              })
            }
            style={{ color: "blue", cursor: "pointer" }}
          >
            {info.getValue() as string}
          </span>
        ),
      },
      {
        header: "Status",
        accessorKey: "status",
      },
      {
        header: "Species",
        accessorKey: "species",
      },
    ],
    [navigate]
  );

  const table = useReactTable({
    data: data?.results ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    pageCount: data?.info?.pages ?? -1,
    manualPagination: true,
    state: {
      pagination: {
        pageIndex: pageIndex - 1,
        pageSize: 20,
      },
    },
  });

  if (isLoading) return <div>Loading characters...</div>;
  if (isError) return <div>Error loading characters</div>;

  const totalPages = data?.info?.pages ?? 1;

  return (
    <div>
      <h1>Character List</h1>
      <table border={1} cellPadding={10} style={{ borderCollapse: "collapse" }}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "1rem", display: "flex", gap: "1rem" }}>
        <button
          onClick={() => setPageIndex((prev) => Math.max(prev - 1, 1))}
          disabled={pageIndex === 1}
        >
          Previous
        </button>

        <span>
          Page {pageIndex} of {totalPages}
        </span>

        <button
          onClick={() => setPageIndex((prev) => Math.min(prev + 1, totalPages))}
          disabled={pageIndex === totalPages}
        >
          Next
        </button>

        {isFetching && <span>Loading...</span>}
      </div>
    </div>
  );
}
