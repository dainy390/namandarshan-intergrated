import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/utils/api";
import { Plus, Pencil, Trash2, ArrowLeft, Search } from "lucide-react";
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

const PrasadamList = () => {
    const [prasadams, setPrasadams] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPrasadams();
    }, []);

    const fetchPrasadams = async () => {
        try {
            const res = await fetch(getApiUrl("/api/prasadams"));
            const data = await res.json();
            setPrasadams(data);
        } catch (error) {
            console.error("Error fetching prasadams:", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this prasadam?")) return;

        try {
            await fetch(getApiUrl(`/api/prasadams/${id}`), { method: "DELETE" });
            toast({ title: "Prasadam deleted" });
            fetchPrasadams();
        } catch (error) {
            toast({ title: "Error deleting prasadam", variant: "destructive" });
        }
    };

    const filteredPrasadams = prasadams.filter((prasadam: any) =>
        prasadam.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="ghost" onClick={() => navigate("/admin")}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <div className="flex-1 flex justify-between items-center">
                    <h1 className="text-3xl font-bold font-display">Manage Prasadam</h1>
                    <Link to="/admin/prasadam/new">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" /> Add Prasadam
                        </Button>
                    </Link>
                    <Link to="/admin/activity" className="ml-2">
                        <Button variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100">
                            Activity Logs
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                    placeholder="Search prasadam..."
                    className="pl-10 max-w-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-lg border shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Details</TableHead>
                            <TableHead>Temple</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredPrasadams.map((prasadam: any) => (
                            <TableRow key={prasadam.id}>
                                <TableCell className="flex gap-4 items-center">
                                    <img
                                        src={prasadam.image}
                                        alt={prasadam.title}
                                        className="w-12 h-12 rounded object-cover bg-gray-100"
                                    />
                                    <div>
                                        <div className="font-bold">{prasadam.title}</div>
                                        <div className="text-sm text-muted-foreground w-64 truncate">{prasadam.description}</div>
                                    </div>
                                </TableCell>
                                <TableCell>{prasadam.templeName}</TableCell>
                                <TableCell>{prasadam.location}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Link to={`/admin/prasadam/edit/${prasadam.id}`}>
                                            <Button variant="outline" size="icon">
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => handleDelete(prasadam.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default PrasadamList;
