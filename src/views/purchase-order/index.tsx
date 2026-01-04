import SectionContainer, {
  SectionHeader,
  SectionBody,
  SectionFooter,
} from "@/components/content-container";
import CreatePOForm from "@/components/form/create-po";
import WithSidebar from "@/components/layout/WithSidebar";
import { MyPagination } from "@/components/my-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatTanggal } from "@/lib/utils";
import { getCurrentUser } from "@/services/auth";
import { getAllPo } from "@/services/purchase-order";
import type { UserComplete } from "@/types";
import { PagingSize } from "@/types/enum";
import { Plus, Eye, Package } from "lucide-react";
import { useEffect, useState, Component } from "react";
import { toast } from "sonner";

// Error Boundary Component
class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("❌ Error in CreatePOForm:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-red-300 bg-red-50 rounded-sm">
          <p className="text-red-800 font-semibold mb-2">
            ⚠️ Error loading form
          </p>
          <p className="text-sm text-red-600 mb-2">
            {this.state.error?.message || "Unknown error"}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Coba Lagi
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Component Detail PO Dialog
function PODetailDialog({ po }: { po: any }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Eye className="h-4 w-4 mr-1" />
          Detail
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Detail Purchase Order
          </DialogTitle>
          <DialogDescription>
            Informasi lengkap Purchase Order {po.po_kode}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Info PO Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Kode PO</Label>
                <p className="font-semibold text-lg">{po.po_kode}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Tanggal PO</Label>
                <p className="font-medium">
                  {po.po_tanggal ? formatTanggal(po.po_tanggal) : '-'}
                </p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Tanggal Estimasi</Label>
                <p className="font-medium">
                  {po.po_estimasi ? formatTanggal(po.po_estimasi) : '-'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    po.po_status === 'open' || po.po_status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800' 
                      : po.po_status === 'approved' || po.po_status === 'purchased'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {po.po_status === 'open' ? 'Pending' : 
                     po.po_status === 'approved' ? 'Purchased' :
                     po.po_status === 'received' ? 'Received' : po.po_status}
                  </span>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">PIC</Label>
                <p className="font-medium">{po.po_pic || '-'}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Keterangan</Label>
                <p className="font-medium text-sm">
                  {po.po_keterangan || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Info Purchase Request */}
          {po.purchase_request && (
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Informasi Purchase Request
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Kode PR</Label>
                  <p className="font-medium">{po.purchase_request.pr_kode}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Lokasi</Label>
                  <p className="font-medium">{po.purchase_request.pr_lokasi}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Tanggal PR</Label>
                  <p className="font-medium">
                    {formatTanggal(po.purchase_request.pr_tanggal)}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status PR</Label>
                  <p className="font-medium capitalize">{po.purchase_request.pr_status}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">PIC PR</Label>
                  <p className="font-medium">{po.purchase_request.pr_pic || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Tabel Item dari PR */}
          {po.purchase_request?.details && po.purchase_request.details.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Item Purchase Request</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-12 text-center">No</TableHead>
                      <TableHead>Part Number</TableHead>
                      <TableHead>Part Name</TableHead>
                      <TableHead className="text-center">Satuan</TableHead>
                      <TableHead className="text-center">Qty</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {po.purchase_request.details.map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="text-center">{index + 1}</TableCell>
                        <TableCell className="font-mono text-sm">
                          {item.dtl_pr_part_number}
                        </TableCell>
                        <TableCell>{item.dtl_pr_part_name}</TableCell>
                        <TableCell className="text-center">{item.dtl_pr_satuan}</TableCell>
                        <TableCell className="text-center font-medium">
                          {item.dtl_pr_qty}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t text-xs text-muted-foreground space-y-1">
            <p>Dibuat: {formatTanggal(po.created_at)}</p>
            <p>Diperbarui: {formatTanggal(po.updated_at)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function PurchaseOrder() {
  const [refresh, setRefresh] = useState<boolean>(false);
  const [user, setUser] = useState<UserComplete | null>(null);
  const [pos, setPos] = useState<any[]>([]);
  const [filteredPos, setFilteredPos] = useState<any[]>([]);
  const [poToShow, setPoToShow] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // State untuk Filtering
  const [kodePo, setKodePo] = useState<string>("");
  const [kodePr, setKodePr] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    async function fetchUser() {
      try {
        const userData = await getCurrentUser();
        console.log("✅ User data loaded:", userData);
        setUser(userData);
      } catch (error) {
        console.error("❌ Error fetching user:", error);
        toast.error("Gagal mengambil data user");
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    async function fetchAllPOs() {
      try {
        const poResult = await getAllPo();
        console.log("📦 PO Data from API:", poResult);
        setPos(poResult || []);
        setFilteredPos(poResult || []);
      } catch (error) {
        setPos([]);
        setFilteredPos([]);
        toast.error(
          `Gagal mengambil data PO: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    fetchAllPOs();
  }, [refresh]);

  useEffect(() => {
    let filtered = pos;

    if (kodePo) {
      filtered = filtered.filter((po: any) =>
        po.po_kode?.toLowerCase().includes(kodePo.toLowerCase())
      );
    }

    if (kodePr) {
      filtered = filtered.filter((po: any) =>
        po.purchase_request?.pr_kode?.toLowerCase().includes(kodePr.toLowerCase())
      );
    }

    if (status) {
      filtered = filtered.filter((po: any) => po.po_status === status);
    }

    setFilteredPos(filtered);
    setCurrentPage(1);
  }, [pos, kodePo, kodePr, status]);

  useEffect(() => {
    if (!filteredPos || !Array.isArray(filteredPos)) {
      setPoToShow([]);
      return;
    }

    const startIndex = (currentPage - 1) * PagingSize;
    const endIndex = startIndex + PagingSize;
    setPoToShow(filteredPos.slice(startIndex, endIndex));
  }, [filteredPos, currentPage]);

  function resetFilters() {
    setKodePo("");
    setKodePr("");
    setStatus("");
    toast.success("Filter telah direset.");
  }

  function nextPage() {
    setCurrentPage((prev) => prev + 1);
  }

  function previousPage() {
    setCurrentPage((prev) => (prev > 1 ? prev - 1 : 1));
  }

  function pageChange(page: number) {
    setCurrentPage(page);
  }

  return (
    <WithSidebar>
      {/* Data PO */}
      <SectionContainer span={12}>
        <SectionHeader>Daftar Purchase Order</SectionHeader>
        <SectionBody className="grid grid-cols-12 gap-2">
          {/* Filtering */}
          <div className="col-span-12 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-12 md:col-span-6 lg:col-span-7">
              <Input
                id="search-kode-po"
                placeholder="Ketik kode PO untuk memfilter..."
                value={kodePo}
                onChange={(e) => setKodePo(e.target.value)}
              />
            </div>

            <div className="col-span-6 md:col-span-3 lg:col-span-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full">
                    Filter Tambahan
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">
                      Filter Lanjutan
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Saring data berdasarkan kriteria lain.
                    </p>
                  </div>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="filter-kode-pr">Kode PR</Label>
                      <Input
                        id="filter-kode-pr"
                        placeholder="Cari kode PR..."
                        value={kodePr}
                        onChange={(e) => setKodePr(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="filter-status">Status</Label>
                      <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pilih Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Pending</SelectItem>
                          <SelectItem value="approved">Purchased</SelectItem>
                          <SelectItem value="received">Received</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="col-span-6 md:col-span-3 lg:col-span-2">
              <Button
                className="w-full"
                variant={"destructive"}
                onClick={resetFilters}
              >
                Hapus Filter
              </Button>
            </div>
          </div>
          
          <div className="col-span-12 border rounded-sm overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="p-2 border">No</TableHead>
                  <TableHead className="p-2 border">Kode PO</TableHead>
                  <TableHead className="p-2 border">Kode PR</TableHead>
                  <TableHead className="p-2 border">Tanggal PO</TableHead>
                  <TableHead className="p-2 border">Tanggal Estimasi</TableHead>
                  <TableHead className="p-2 border">Status</TableHead>
                  <TableHead className="p-2 border">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {poToShow.length > 0 ? (
                  poToShow.map((po: any, index) => (
                    <TableRow key={po.po_id || index}>
                      <TableCell className="p-2 border">
                        {PagingSize * (currentPage - 1) + (index + 1)}
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        {po.po_kode || '-'}
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        {po.purchase_request?.pr_kode || '-'}
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        {po.po_tanggal ? formatTanggal(po.po_tanggal) : '-'}
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        {po.po_estimasi ? formatTanggal(po.po_estimasi) : '-'}
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          po.po_status === 'open' || po.po_status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800' 
                            : po.po_status === 'approved' || po.po_status === 'purchased'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {po.po_status === 'open' ? 'Pending' : 
                           po.po_status === 'approved' ? 'Purchased' :
                           po.po_status === 'received' ? 'Received' : po.po_status}
                        </span>
                      </TableCell>
                      
                      <TableCell className="p-2 border">
                        <PODetailDialog po={po} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="p-4 text-center text-muted-foreground"
                    >
                      Tidak ada Purchase Order ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </SectionBody>

        <SectionFooter>
          <MyPagination
            data={filteredPos}
            triggerNext={nextPage}
            triggerPageChange={pageChange}
            triggerPrevious={previousPage}
            currentPage={currentPage}
          />
        </SectionFooter>
      </SectionContainer>

      {/* Tambah PO */}
      {!user ? (
        <SectionContainer span={12}>
          <SectionHeader>Tambah PO Baru</SectionHeader>
          <SectionBody className="grid grid-cols-12 gap-2">
            <div className="col-span-12 p-8 text-center text-muted-foreground">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p>Memuat informasi user...</p>
            </div>
          </SectionBody>
        </SectionContainer>
      ) : user.role === "warehouse" || user.role === "purchasing" ? (
        <SectionContainer span={12}>
          <SectionHeader>Tambah PO Baru</SectionHeader>
          <SectionBody className="grid grid-cols-12 gap-2">
            <div className="col-span-12 border border-border rounded-sm p-2">
              <ErrorBoundary>
                <CreatePOForm setRefresh={setRefresh} user={user} />
              </ErrorBoundary>
            </div>
          </SectionBody>
          <SectionFooter>
            <Button
              className="w-full flex gap-4"
              type="submit"
              form="create-po-form"
            >
              Tambah <Plus />
            </Button>
          </SectionFooter>
        </SectionContainer>
      ) : (
        <SectionContainer span={12}>
          <SectionHeader>Tambah PO Baru</SectionHeader>
          <SectionBody className="grid grid-cols-12 gap-2">
            <div className="col-span-12 p-8 text-center border border-dashed rounded-sm">
              <p className="text-muted-foreground mb-2">
                Anda tidak memiliki akses untuk menambah PO
              </p>
              <p className="text-sm text-muted-foreground">
                Role Anda: <span className="font-mono font-semibold">{user.role}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                (Hanya warehouse dan purchasing yang dapat menambah PO)
              </p>
            </div>
          </SectionBody>
        </SectionContainer>
      )}
    </WithSidebar>
  );
}