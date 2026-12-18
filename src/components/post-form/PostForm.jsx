import React from "react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { Input, Button, Select, RTE } from "../index";
import appwriteService from "../../appwrite/config";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import SafeImage from "../SafeImage";

function PostForm({ post }) {
  const resolvedImageId =
    post?.featureimage || post?.featuredImage || post?.featureImage || "";
  const { register, handleSubmit, watch, setValue ,getValues , control, formState: { isSubmitting } } = useForm({
    // we pass those value which we want to pass it || here we have to know about may be user came for update so pasiing defaut val is not good because sometime  we are passing a update data like put in form . so we put dynamic data in defualt val
    defaultValues: {
      title: post?.title || "",
      slug: post?.slug || " ",
      content: post?.content || "",
      status: post?.status || "active",
    },
  });
  // console.log( "i am coming ", getValues('content'))
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);
  const [submitError, setSubmitError] = React.useState("");
  // console.log("====================== id user data is commingor not ======== " , userData)

  const submit = async (data) => {
    const image = data.image?.[0];
    setSubmitError("");
    let uploadedFile = null;
    try {
      if (!userData?.$id) {
        throw new Error("Please sign in again before saving this story.");
      }

      if (post) {
        uploadedFile = image
          ? await appwriteService.uploadFile(image, userData.$id)
          : null;
        const dbpost = await appwriteService.updatePost(post.$id, {
          title: data.title,
          content: data.content,
          status: data.status,
          featureimage: uploadedFile ? uploadedFile.$id : resolvedImageId,
          publishedAt:
            post.publishedAt ||
            (data.status === "active"
              ? post.status === "active"
                ? post.$createdAt || new Date().toISOString()
                : new Date().toISOString()
              : undefined),
        });
        if (uploadedFile) {
          if (
            resolvedImageId &&
            !appwriteService.isExternalFile(resolvedImageId)
          ) {
            await appwriteService.deleteFile(resolvedImageId);
          }
        }
        navigate(`/post/${dbpost.$id}`);
        return;
      }

      if (!image) {
        throw new Error("Choose a cover image before publishing.");
      }
      uploadedFile = await appwriteService.uploadFile(image, userData.$id);
      const dbpost = await appwriteService.createPost({
        title: data.title,
        slug: data.slug,
        content: data.content,
        status: data.status || "active",
        userid: userData.$id,
        featureimage: uploadedFile.$id,
      });
      navigate(data.status === "inactive" ? `/post/${dbpost.$id}` : "/");
    } catch (error) {
      if (uploadedFile && !post) {
        await appwriteService.deleteFile(uploadedFile.$id);
      }
      setSubmitError(
        error?.message || "Your story could not be saved. Please try again.",
      );
    }
  };

//    uper button closed 

  const slugTransform = useCallback((value)=>{
    if (value && typeof(value) === 'string')
        // const slug = value.toLowerCase().replace(/ /g, '-') way of slugify 
        return value
        .trim()
        .toLowerCase()
        .replace(/^[a-zA-Z\d\s]/g,'-')
        .replace(/\s/g,'-')
        //  '''is writen by chat gpt '''
    return " ";
    
  } , []);
  React.useEffect(()=>{
    const subscription = watch((value , {name})=>{
        if (name === 'title'){
            setValue('slug' , slugTransform(value.title , {shouldValidate : true }))
        }
    })
    //  her we can give any name not subscribe to call any function 
    return () => {
        // so we have to unsubscribe  it agood method to optemize so it caan not came under loop . 
        subscription.unsubscribe 
    }

  }, [watch , slugTransform , setValue])

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,1fr)]"
    >
      {submitError && (
        <p
          role="alert"
          className="lg:col-span-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </p>
      )}
      <div className="space-y-6">
        <Input
          label="Story title"
          placeholder="Give your story a clear title"
          {...register("title", { required: true })}
        />
        <Input
          label="URL slug"
          placeholder="story-url"
          {...register("slug", { required: true })}
          onInput={(event) => {
            setValue("slug", slugTransform(event.currentTarget.value), {
              shouldValidate: true,
            });
          }}
        />
        <RTE
          label="Story content"
          name="content"
          control={control}
          defaultValue={getValues("content")}
        />
      </div>

      <aside className="h-fit space-y-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-semibold text-slate-950">
          Publishing details
        </h2>
        <Input
          label="Cover image"
          type="file"
          accept="image/png, image/jpeg, image/gif"
          {...register("image", { required: !post })}
        />
        {post && resolvedImageId && (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <SafeImage
              src={appwriteService.getFilePreview(resolvedImageId)}
              alt={post.title}
              className="aspect-[16/10] w-full object-cover"
              fallbackSeed={post.$id || post.title}
              width={720}
              height={450}
            />
          </div>
        )}
        <Select
          options={["active", "inactive"]}
          label="Status"
          {...register("status", { required: true })}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting
            ? post
              ? "Saving…"
              : "Publishing…"
            : post
              ? "Save changes"
              : "Publish story"}
        </Button>
      </aside>
    </form>
  );
}

export default PostForm;
