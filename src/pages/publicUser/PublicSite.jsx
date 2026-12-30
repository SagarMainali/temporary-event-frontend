import { useEffect, useState } from 'react';
import { getPublicWebsiteUrl } from '@/config/urls';
import PhotographyClassView from '@/templates/photographyClass/components/PhotographyClassView'
import { Loader2 } from 'lucide-react';
import axios from "@/axiosConfig"
import { Toaster } from "sonner";

function PublicSite({ subdomain }) {
  console.log("🚀 ~ PublicSite ~ subdomain:", subdomain)

  const [loading, setLoading] = useState(true);

  const [website, setWebsite] = useState();

  // fetch the website data with the subdomain prop
  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        const response = await axios.get(getPublicWebsiteUrl(subdomain));
        setWebsite(response.data.data);
      } catch (error) {
        console.error("Error fetching website", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWebsite();
  }, [])

  if (loading) return (
    <div className="flex justify-center items-center h-screen" >
      <Loader2 className="animate-spin text-gray-600" size={40} />
    </div>
  )

  if (!website) return (
    <div className="flex justify-center items-center h-screen" >
      <h2>No website found with the provided subdomain <b>"{subdomain}"</b>. Please recheck your subdomain in the URL.</h2>
    </div>
  )

  return (
    // from switch case render corresponding Template Component through website.baseTemplate.templateName and pass website data
    <>
      {/* temporarily use same template for all */}
      <PhotographyClassView data={website} />
      <Toaster
        theme="dark" // light, dark or system
        toastOptions={{
          className: "bg-background text-foreground border border-border shadow-lg rounded-md",
          duration: 1500,
        }}
      />
    </>
  )
}

export default PublicSite
