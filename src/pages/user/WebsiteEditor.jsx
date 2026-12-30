import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import axios from "@/axiosConfig";
import PhotographyClassEdit from '@/templates/photographyClass/components/PhotographyClassEdit';
import { Globe, GlobeLock, Save, Eye, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Alert from './components/Alert';
import Modal from './components/Modal';
import PublishWebsiteForm from './PublishWebsiteForm';
import { deleteWebsiteUrl, getWebsiteUrl, saveWebsiteUrl, unpublishWebsiteUrl } from '@/config/urls';
import { toast } from 'sonner';
import CMSLoader from '@/components/loaders/CMSLoader';
import { sectionKeys } from '@/templates/photographyClass/constants';
import { buildWebsiteUrl } from '@/utils/utils';

export default function WebsiteEditor() {
  const { websiteId } = useParams();
  const [website, setWebsite] = useState();
  const [loading, setLoading] = useState();
  const [subdomain, setSubdomain] = useState(null);
  // const [websiteUrl, setWebsiteUrl] = useState(null);
  // this is used to mark that the section has been updated and saved on localstorage, which then will be used to render buttons conditionally
  // for eg: show "Save All" button only when one of the sections gets updated
  const [editedContentsPresentOnLocal, setEditedContentsPresentOnLocal] = useState(false);
  // console.log("🚀 ~ WebsiteEditor ~ website:", website);

  const navigate = useNavigate();

  const fetchWebsite = async () => {
    try {
      const response = await axios.get(getWebsiteUrl(websiteId));
      setWebsite(response.data.data);
      // setWebsiteUrl(response.data.data.url);
      setSubdomain(response.data.data.subdomain)
    } catch (error) {
      console.error("Error fetching website", error);
    }
  };

  useEffect(() => {
    fetchWebsite();
  }, []);

  // get all sections of photographyClass website from localstorage
  const getAllWebsiteSections = () => {
    const sections = sectionKeys.map((key) => {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    }).filter(Boolean); // Removes any null entries

    return sections;
  };

  // clear all sections data from localstorage
  const clearAllWebsiteSections = () => {
    sectionKeys.forEach((key) => {
      localStorage.removeItem(key);
    });
  };

  // send the section saved in localstorage to backend and clear localstorage
  const updateWebsiteSections = async () => {
    const sections = getAllWebsiteSections();

    if (sections.length === 0) {
      toast.warning("Nothing to save. You have not edited any section.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.patch(saveWebsiteUrl(websiteId), {
        sections
      })

      if (response.data.success) {
        // console.log("Sections updated:", response.data);
        toast.success("Successfully saved changes")
        clearAllWebsiteSections(); // remove data from localstorage
        setEditedContentsPresentOnLocal(false);
        await fetchWebsite(); // fetch latest data from db
      }
    } catch (err) {
      console.error("Request error:", err);
    } finally {
      setLoading(false);
    }
  };

  // to unpublish website through alert modal
  const unpublishWebsite = async () => {
    setLoading(true);

    try {
      const response = await axios.patch(unpublishWebsiteUrl(websiteId));
      if (response.data.success) {
        toast.success("The website has been unpublished");
        // setWebsiteUrl(null);
        setSubdomain(null);
      }
    } catch (error) {
      toast.error("Couldn't unpublish this site at the moment. Please try again later.");
      console.log("Error in unpublishing website:", error);
    } finally {
      setLoading(false);
    }
  }

  // to delete website through alert modal
  const deleteWebsite = async () => {
    try {
      const response = await axios.delete(deleteWebsiteUrl(websiteId));
      if (response.data.success) {
        toast.success("The website has been deleted. You are being redirected to another page...");
        clearAllWebsiteSections();
        setTimeout(() => navigate(`/events`), 3000);
      }
    } catch (error) {
      toast.error("Couldn't delete this site at the moment. Please try again later.");
      console.log("Error in deleting website:", error);
    }
  }

  // check if contents are saved locally
  useEffect(() => {
    const sections = getAllWebsiteSections();
    setEditedContentsPresentOnLocal(sections.length > 0);
  }, [])

  if (!website || loading) {
    return <CMSLoader />
  }

  return (
    <div>
      <div className="mb-4 flex justify-between">
        <div>
          {editedContentsPresentOnLocal && (
            <Button onClick={updateWebsiteSections}>
              Save All <Save className='animate-pulse' />
            </Button>
          )
          }
        </div>

        {/* {websiteUrl */}
        {subdomain
          ?
          <div className='space-x-2'>
            {/* website.url is not flexible because the url is either dev or prod */}
            {/* <Link to={websiteUrl} target="_blank" rel="noopener noreferrer"> */}
            <Link to={buildWebsiteUrl(subdomain)} target="_blank" rel="noopener noreferrer">
              <Button>View Published Site <Globe className='text-green-400 animate-pulse' /></Button>
            </Link>
            <Alert
              triggerer={<Button>Unpublish Site <GlobeLock className='text-red-400' /></Button>}
              title="Unpublish Website?"
              description="Your site will be removed from live along with linked subdomain. Do you want to proceed?"
              confirmationAction={unpublishWebsite}
            />
          </div>
          :
          <div className='space-x-2'>
            {/* <Link to={`${import.meta.env.VITE_FRONTEND_BASE_URL}?appMode=website&websiteId=${websiteId}`} target="_blank" rel="noopener noreferrer"> */}
            <Link to={`/?appMode=website&websiteId=${websiteId}`} target="_blank" rel="noopener noreferrer">
              <Button>Preview Website<Eye /></Button>
            </Link>
            <Modal
              triggerer={<Button>Publish Website <Globe /></Button>}
              title="Pubilsh this website"
              description="Add a suitable subdomain for your website. This subdomain will be used to access your website once it goes live."
              // content={<PublishWebsiteForm websiteId={websiteId} setWebsiteUrl={setWebsiteUrl} />}
              content={<PublishWebsiteForm websiteId={websiteId} subdomain={subdomain} setSubdomain={setSubdomain} />}
            />
          </div>
        }

        <Alert
          triggerer={<Button>Delete Website <Trash2 className='text-red-400' /></Button>}
          title="Delete this website?"
          description="Your website and its entire data will be deleted. Do you want to proceed?"
          confirmationAction={deleteWebsite}
        />
      </div>

      {/* Template rendering */}
      {
        (() => {
          switch (website.baseTemplate.templateName) {
            case 'Photography Class':
              return <PhotographyClassEdit data={website} setEditedContentsPresentOnLocal={setEditedContentsPresentOnLocal} />;
            default:
              return <PhotographyClassEdit data={website} setEditedContentsPresentOnLocal={setEditedContentsPresentOnLocal} />; // temporarily use same template for all
              // return <div>Website not found</div>;
          }
        })()
      }
    </div >
  );
}
