import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/utils/api";
import { Plus, Pencil, Trash2, Search, Eye, ArrowLeft } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";

const DarshanList = () => {
    const [darshans, setDarshans] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();

    useEffect(() => {
        fetchDarshans();
    }, []);

    const fetchDarshans = async () => {
        try {
            const res = await fetch(getApiUrl("/api/darshan"));
            const data = await res.json();
            setDarshans(data);
        } catch (error) {
            console.error("Error fetching darshan data:", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this entry?")) return;

        try {
            const res = await fetch(getApiUrl(`/api/darshan/${id}`), { method: "DELETE" });
            if (!res.ok) throw new Error("Delete failed");

            toast({ title: "Darshan entry deleted" });
            fetchDarshans(); // Refresh list
        } catch (error) {
            toast({ title: "Error deleting entry", variant: "destructive" });
        }
    };

    const filteredDarshans = darshans.filter((item: any) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    console.log("All Darshans:", darshans);
    console.log("Filtered Darshans:", filteredDarshans);

    const domesticDarshans = filteredDarshans.filter((item: any) =>
        !item.seoKeywords?.toLowerCase().includes("international")
    );

    const internationalTemples = filteredDarshans.filter((item: any) =>
        item.seoKeywords?.toLowerCase().includes("international")
    );

    console.log("Domestic:", domesticDarshans);
    console.log("International:", internationalTemples);

    const DarshanTable = ({ data, title }: { data: any[], title: string }) => (
        <div className="bg-white rounded-lg border shadow-sm mb-8">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h2 className="font-bold text-lg">{title}</h2>
                {title === "International Temples" && (
                    <Link to="/admin/darshan/new?category=International">
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <Plus className="w-4 h-4 mr-2" /> Add International
                        </Button>
                    </Link>
                )}
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Details</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                No entries found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.map((item: any) => (
                            <TableRow key={item.id}>
                                <TableCell className="flex gap-4 items-center">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-12 h-12 rounded object-cover bg-gray-100 border border-gray-200"
                                    />
                                    <div>
                                        <div className="font-bold text-gray-900">{item.name}</div>
                                        <div className="text-sm text-muted-foreground w-64 truncate">{item.description}</div>
                                    </div>
                                </TableCell>
                                <TableCell>{item.location}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Link to={`/admin/darshan/edit/${item.id}`}>
                                            <Button variant="outline" size="icon">
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-6">
                <Link to="/admin">
                    <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-orange-600">
                        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                    </Button>
                </Link>
            </div>

            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold font-display">Manage Darshan Page</h1>
                <div className="flex gap-2">
                    <Link to="/admin/darshan/new">
                        <Button className="bg-orange-600 hover:bg-orange-700">
                            <Plus className="w-4 h-4 mr-2" /> Add Domestic Darshan
                        </Button>
                    </Link>
                    <Link to="/admin/activity">
                        <Button variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100">
                            Activity Logs
                        </Button>
                    </Link>
                </div>
            </div >

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                    placeholder="Search darshan..."
                    className="pl-10 max-w-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <DarshanTable data={internationalTemples} title="International Temples" />
            <DarshanTable data={domesticDarshans} title="Domestic Darshan" />

        </div >
    );
};

export default DarshanList;
